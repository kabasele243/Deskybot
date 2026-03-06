import { InputNode } from './InputNode'
import { AgentNode } from './AgentNode'
import { ToolNode } from './ToolNode'
import { OutputNode } from './OutputNode'

export const nodeTypes = {
  input: InputNode,
  agent: AgentNode,
  tool: ToolNode,
  output: OutputNode,
}
