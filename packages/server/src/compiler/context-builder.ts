export interface StepOutput {
  stepId: string
  output: string
}

/**
 * Builds the prompt for step N by combining the original user input
 * with the accumulated outputs from previous steps.
 */
export function buildStepContext(
  originalInput: string,
  previousOutputs: StepOutput[],
): string {
  if (previousOutputs.length === 0) {
    return originalInput
  }

  let context = `Original request: ${originalInput}\n\n`
  for (const prev of previousOutputs) {
    context += `--- Output from ${prev.stepId} ---\n${prev.output}\n\n`
  }
  context += 'Based on all the information above, continue with your task.'
  return context
}
