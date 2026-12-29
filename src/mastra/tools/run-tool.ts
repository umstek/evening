import { isValidationError } from "@mastra/core/tools";

interface RunnableTool<Input, Output> {
	id: string;
	// biome-ignore lint/suspicious/noExplicitAny: Mastra types the context per tool, and none of ours use it.
	execute?: (input: Input, context: any) => Promise<Output>;
}

/** Runs a tool directly, without an agent, and returns its output. */
export async function runTool<Input, Output>(
	tool: RunnableTool<Input, Output>,
	input: Input,
) {
	if (!tool.execute) {
		throw new Error(`Tool "${tool.id}" cannot be run`);
	}
	const result = await tool.execute(input, {});
	if (result === undefined || isValidationError(result)) {
		throw new Error(
			`Tool "${tool.id}" failed: ${isValidationError(result) ? result.message : "no output"}`,
		);
	}
	// biome-ignore lint/suspicious/noConfusingVoidType: Mastra's return type includes void.
	return result as Exclude<Output, void | { error: true }>;
}
