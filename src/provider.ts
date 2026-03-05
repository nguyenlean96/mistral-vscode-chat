import * as vscode from 'vscode';
import {
	CancellationToken,
	LanguageModelChatInformation,
	LanguageModelChatProvider,
	PrepareLanguageModelChatModelOptions,
} from 'vscode';
import { Mistral } from "@mistralai/mistralai";
import { convertMessages } from './utils/message';
import { tryParseJSONObject } from './utils/parser';
import { ToolCall } from './types';

export class MistralChatModelProvider implements LanguageModelChatProvider {
  private _isAnswering: boolean = false;
	
	private _toolCallBuffers = new Map<string, ToolCall>();
  
	/**
	 * Create a provider using the given secret storage for the API key.
	 * @param secrets VS Code secret storage.
	 */
	constructor(private readonly secrets: vscode.SecretStorage) {}

	async provideLanguageModelChatInformation(
		options: PrepareLanguageModelChatModelOptions,
		token: CancellationToken,
	): Promise<LanguageModelChatInformation[]> {
		return [
			{
				id: 'mistral-large-latest',
				name: 'Mistral Large 3',
				family: 'Mistral',
				version: '3',
				maxInputTokens: 256000,
				maxOutputTokens: 65536,
				capabilities: {
					toolCalling: true,
				},
			},
			{
				id: 'mistral-large-2512',
				name: 'Mistral Large 3 (25-12-2025)',
				family: 'Mistral',
				version: '3',
				maxInputTokens: 256000,
				maxOutputTokens: 65536,
				capabilities: {
					toolCalling: true,
				},
			},
			{
				id: 'devstral-latest',
				name: 'Devstral 2',
				family: 'Mistral',
				version: '2',
				maxInputTokens: 256000,
				maxOutputTokens: 65536,
				capabilities: {
					toolCalling: true,
				},
			},
			{
				id: 'devstral-medium-latest',
				name: 'Devstral 2 Medium',
				family: 'Mistral',
				version: '2',
				maxInputTokens: 256000,
				maxOutputTokens: 65536,
				capabilities: {
					toolCalling: true,
				},
			},
			{
				id: 'devstral-small-latest',
				name: 'Devstral 2 Small',
				family: 'Mistral',
				version: '2',
				maxInputTokens: 256000,
				maxOutputTokens: 65536,
				capabilities: {
					toolCalling: true,
				},
			},
			{
				id: 'labs-devstral-small-2512',
				name: 'Devstral 2 Small (25-12-2025)',
				family: 'Mistral',
				version: '2',
				maxInputTokens: 256000,
				maxOutputTokens: 65536,
				capabilities: {
					toolCalling: true,
				},
			}
		];
	}

	async provideLanguageModelChatResponse(
		model: LanguageModelChatInformation,
		messages: readonly vscode.LanguageModelChatMessage[],
		options: vscode.ProvideLanguageModelChatResponseOptions,
		progress: vscode.Progress<vscode.LanguageModelResponsePart>,
		token: CancellationToken,
	): Promise<void> {
    try {
      const apiKey = await this.ensureApiKey(false);
      if (!apiKey) {
        throw new Error('Mistral API key not found');
      }

      const convertedMessages = convertMessages(messages, this._toolCallBuffers);

      const trackingProgress: vscode.Progress<vscode.LanguageModelResponsePart> = {
				report: (part) => {
					try {
						progress.report(part);
					} catch (e) {
						console.error('[Mistral Provider] Progress.report failed', {
							modelId: model.id,
							error: e instanceof Error ? { name: e.name, message: e.message } : String(e),
						});
					}
				},
			};

      const client = new Mistral({apiKey});
      const stream = await client.chat.stream({
        model: model.id,
        messages: convertedMessages,
      });

      for await (const chunk of stream) {
        if (token.isCancellationRequested) {
          break;
        }

        if (chunk.data.choices && chunk.data.choices.length > 0) {
          const deltaObj: any = chunk.data.choices[0]?.delta;

          if (deltaObj.content !== undefined && deltaObj.content) {
						const content = deltaObj.content ?? '';
            if (!this._isAnswering) {
							this._isAnswering = true;
            }
            trackingProgress.report(
							new vscode.LanguageModelTextPart(content)
            )
          }
					if (deltaObj.toolCalls !== undefined && deltaObj.toolCalls) {
						for (const tc of deltaObj.toolCalls) {
							let toolArguments: any;
							if (typeof tc.function.arguments === "object") {
								toolArguments = tc.function.arguments;
							} else {
								toolArguments = tryParseJSONObject(tc.function.arguments);
							}
							this._toolCallBuffers.set(tc.id, {
								id: tc.id,
								type: 'function',
								function: {
									...tc.function,
									arguments: toolArguments?.value ? {...toolArguments.value} : toolArguments
								}
							});
							
							trackingProgress.report(
								new vscode.LanguageModelToolCallPart(
									tc.id,
									tc.function.name,
									toolArguments?.value ? {...toolArguments.value} : toolArguments
								)
							)
						}
          }
        }
      }
    } catch (e) {
      console.error(
        '[Mistral] Chat completion request failed',
        {
          modelId: model.id,
          messageCount: messages.length,
          error: e instanceof Error ? { name: e.name, message: e.message } : String(e)
        }
      )
    } finally {
      this._isAnswering = false;
    }
  }

	async provideTokenCount(
		model: LanguageModelChatInformation,
		text: string | vscode.LanguageModelChatRequestMessage,
		token: CancellationToken,
	): Promise<number> {
		if (typeof text === 'string') {
			return Math.ceil(text.length / 4);
		}

		let totalTokens = 0;
		for (const part of text.content) {
			if (part instanceof vscode.LanguageModelTextPart) {
				totalTokens += Math.ceil(part.value.length / 4);
			}
		}

		return totalTokens;
	}

  private async ensureApiKey(silent: boolean): Promise<string | undefined> {
		let apiKey = await this.secrets.get('mistral.apiKey');
		if (!apiKey && !silent) {
			const entered = await vscode.window.showInputBox({
				title: 'Mistral API Key',
				prompt: 'Enter your Mistral API Key',
				ignoreFocusOut: true,
				password: true,
			});

			if (entered && entered.trim()) {
				apiKey = entered.trim();
				await this.secrets.store('mistral.apiKey', apiKey);
			}
		}

		return apiKey;
	}
}
