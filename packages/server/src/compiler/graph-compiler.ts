import { Agent } from '@mastra/core/agent'
import {
  buildExecutionLayers,
  validateGraph,
  type ModeManifest,
  type AgentNodeData,
  type ToolNodeData,
  type NodeType,
  type ExecuteStreamEvent,
} from '@wingy/shared'
import { buildStepContext, type StepOutput } from './context-builder'
import type { ToolRegistry } from '../registry/tool-registry'

/**
 * A simple async queue for merging concurrent SSE event streams.
 * Parallel nodes push events into the queue; the generator pulls from it.
 */
class AsyncEventQueue {
  private queue: ExecuteStreamEvent[] = []
  private resolve: ((value: void) => void) | null = null
  private done = false

  push(item: ExecuteStreamEvent): void {
    this.queue.push(item)
    if (this.resolve) {
      this.resolve()
      this.resolve = null
    }
  }

  finish(): void {
    this.done = true
    if (this.resolve) {
      this.resolve()
      this.resolve = null
    }
  }

  async *[Symbol.asyncIterator](): AsyncGenerator<ExecuteStreamEvent> {
    while (true) {
      while (this.queue.length > 0) {
        yield this.queue.shift()!
      }
      if (this.done) return
      await new Promise<void>((r) => {
        this.resolve = r
      })
    }
  }
}

/**
 * Runs a single agent node: streams its response and pushes SSE events
 * into the provided queue.
 */
async function runAgentNode(
  node: NodeType,
  context: string,
  queue: AsyncEventQueue,
  outputs: StepOutput[],
): Promise<void> {
  const data = node.data as AgentNodeData
  const agent = new Agent({
    id: node.id,
    name: node.id,
    instructions: data.systemPrompt,
    model: data.model,
  })

  const response = await agent.stream([
    { role: 'user' as const, content: context },
  ])

  let fullText = ''
  for await (const chunk of response.textStream) {
    fullText += chunk
    queue.push({
      type: 'step-chunk',
      stepId: node.id,
      data: chunk,
      timestamp: Date.now(),
    })
  }

  outputs.push({ stepId: node.id, output: fullText })
  queue.push({
    type: 'step-complete',
    stepId: node.id,
    data: fullText,
    timestamp: Date.now(),
  })
}

/**
 * Runs a single tool node: executes the tool handler and pushes SSE events
 * into the provided queue. Tool execution is atomic (non-streaming).
 */
async function runToolNode(
  node: NodeType,
  context: string,
  toolRegistry: ToolRegistry,
  queue: AsyncEventQueue,
  outputs: StepOutput[],
): Promise<void> {
  const data = node.data as ToolNodeData
  const handler = toolRegistry.get(data.toolId)
  if (!handler) {
    throw new Error(`Unknown tool: "${data.toolId}"`)
  }

  const result = await handler({ text: context, config: data.config })

  queue.push({
    type: 'step-chunk',
    stepId: node.id,
    data: result.text,
    timestamp: Date.now(),
  })

  outputs.push({ stepId: node.id, output: result.text })
  queue.push({
    type: 'step-complete',
    stepId: node.id,
    data: result.text,
    timestamp: Date.now(),
  })
}

export class GraphCompiler {
  private toolRegistry: ToolRegistry

  constructor(toolRegistry: ToolRegistry) {
    this.toolRegistry = toolRegistry
  }

  /**
   * Compiles a ModeManifest into an executable async generator that runs
   * the node pipeline with parallel execution for independent branches
   * and yields SSE-compatible events.
   */
  compile(manifest: ModeManifest) {
    const { nodes, edges } = manifest.graph

    // Validate the graph first
    const validation = validateGraph(nodes, edges)
    if (!validation.valid) {
      throw new Error(
        `Invalid graph: ${validation.errors.join('; ')}`,
      )
    }

    // Build execution layers (nodes within a layer can run in parallel)
    const allLayers = buildExecutionLayers(nodes, edges)

    // Filter each layer to executable nodes (agent + tool), skip input/output
    const executableLayers = allLayers
      .map((layer) =>
        layer.filter((n) => n.type === 'agent' || n.type === 'tool'),
      )
      .filter((layer) => layer.length > 0)

    if (executableLayers.flat().length === 0) {
      throw new Error('Graph must contain at least one agent or tool node')
    }

    const toolRegistry = this.toolRegistry

    return async function* execute(
      userInput: string,
    ): AsyncGenerator<ExecuteStreamEvent> {
      const previousOutputs: StepOutput[] = []

      for (const layer of executableLayers) {
        // All nodes in a layer see the same context (user input + all completed previous layers)
        const context = buildStepContext(userInput, previousOutputs)

        if (layer.length === 1) {
          // Single node: run directly with sequential streaming (no queue overhead)
          const node = layer[0]

          yield {
            type: 'step-start',
            stepId: node.id,
            data: '',
            timestamp: Date.now(),
          }

          if (node.type === 'agent') {
            const data = node.data as AgentNodeData
            const agent = new Agent({
              id: node.id,
              name: node.id,
              instructions: data.systemPrompt,
              model: data.model,
            })

            const response = await agent.stream([
              { role: 'user' as const, content: context },
            ])

            let fullText = ''
            for await (const chunk of response.textStream) {
              fullText += chunk
              yield {
                type: 'step-chunk',
                stepId: node.id,
                data: chunk,
                timestamp: Date.now(),
              }
            }

            previousOutputs.push({ stepId: node.id, output: fullText })
            yield {
              type: 'step-complete',
              stepId: node.id,
              data: fullText,
              timestamp: Date.now(),
            }
          } else if (node.type === 'tool') {
            const data = node.data as ToolNodeData
            const handler = toolRegistry.get(data.toolId)
            if (!handler) {
              throw new Error(`Unknown tool: "${data.toolId}"`)
            }

            const result = await handler({
              text: context,
              config: data.config,
            })

            yield {
              type: 'step-chunk',
              stepId: node.id,
              data: result.text,
              timestamp: Date.now(),
            }

            previousOutputs.push({ stepId: node.id, output: result.text })
            yield {
              type: 'step-complete',
              stepId: node.id,
              data: result.text,
              timestamp: Date.now(),
            }
          }
        } else {
          // Multiple nodes: run in parallel, merge events via AsyncEventQueue
          const eventQueue = new AsyncEventQueue()
          const layerOutputs: StepOutput[] = []

          // Emit all step-start events for the layer
          for (const node of layer) {
            eventQueue.push({
              type: 'step-start',
              stepId: node.id,
              data: '',
              timestamp: Date.now(),
            })
          }

          // Launch all nodes concurrently
          let pendingCount = layer.length
          for (const node of layer) {
            const run =
              node.type === 'agent'
                ? runAgentNode(node, context, eventQueue, layerOutputs)
                : runToolNode(
                    node,
                    context,
                    toolRegistry,
                    eventQueue,
                    layerOutputs,
                  )

            run
              .catch((err) => {
                const message =
                  err instanceof Error ? err.message : 'Unknown error'
                eventQueue.push({
                  type: 'error',
                  stepId: node.id,
                  data: message,
                  timestamp: Date.now(),
                })
              })
              .finally(() => {
                pendingCount--
                if (pendingCount === 0) eventQueue.finish()
              })
          }

          // Yield events as they arrive from any node in the layer
          for await (const event of eventQueue) {
            yield event
          }

          previousOutputs.push(...layerOutputs)
        }
      }

      // Emit workflow-complete event
      yield {
        type: 'workflow-complete',
        data: previousOutputs.map((o) => o.output).join('\n\n'),
        timestamp: Date.now(),
      }
    }
  }
}
