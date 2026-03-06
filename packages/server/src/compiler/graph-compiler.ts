import { Agent } from '@mastra/core/agent'
import { createStep, createWorkflow } from '@mastra/core/workflows'
import { z } from 'zod'
import {
  topologicalSort,
  validateGraph,
  type ModeManifest,
  type AgentNodeData,
} from '@wingy/shared'
import { buildStepContext, type StepOutput } from './context-builder'

export class GraphCompiler {
  /**
   * Compiles a ModeManifest into an executable function that runs the
   * agent pipeline sequentially and yields SSE-compatible events.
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

    // Get execution order
    const sortedNodes = topologicalSort(nodes, edges)

    // Filter to agent nodes only (input/output are handled separately)
    const agentNodes = sortedNodes.filter((n) => n.type === 'agent')

    if (agentNodes.length === 0) {
      throw new Error('Graph must contain at least one agent node')
    }

    // Return an async generator that executes each agent step and yields events
    return async function* execute(userInput: string) {
      const previousOutputs: StepOutput[] = []

      for (const node of agentNodes) {
        const data = node.data as AgentNodeData
        const agent = new Agent({
          name: node.id,
          instructions: data.systemPrompt,
          model: data.model,
        })

        const context = buildStepContext(userInput, previousOutputs)

        // Emit step-start event
        yield {
          type: 'step-start' as const,
          stepId: node.id,
          data: '',
          timestamp: Date.now(),
        }

        // Stream the agent's response
        const response = await agent.stream([
          { role: 'user' as const, content: context },
        ])

        let fullText = ''
        for await (const chunk of response.textStream) {
          fullText += chunk
          yield {
            type: 'step-chunk' as const,
            stepId: node.id,
            data: chunk,
            timestamp: Date.now(),
          }
        }

        previousOutputs.push({ stepId: node.id, output: fullText })

        // Emit step-complete event
        yield {
          type: 'step-complete' as const,
          stepId: node.id,
          data: fullText,
          timestamp: Date.now(),
        }
      }

      // Emit workflow-complete event
      yield {
        type: 'workflow-complete' as const,
        data: previousOutputs.map((o) => o.output).join('\n\n'),
        timestamp: Date.now(),
      }
    }
  }
}
