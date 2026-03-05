import { AssistantMessage, SystemMessage, ToolMessage, UserMessage } from "@mistralai/mistralai/models/components";


export interface ToolCall {
	id: string;
	type: "function";
	function: { name: string; arguments: string };
}

export type ChatRole = "system" | "user" | "assistant" | "tool";

export type ChatMessage =
    | (AssistantMessage & { role: "assistant" })
    | (SystemMessage & { role: "system" })
    | (ToolMessage & { role: "tool" })
    | (UserMessage & { role: "user" })
