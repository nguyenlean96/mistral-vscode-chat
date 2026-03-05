// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { MistralChatModelProvider } from './provider';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
	const provider = new MistralChatModelProvider(context.secrets);
	vscode.lm.registerLanguageModelChatProvider("mistral", provider);

	const mistralManageCmd = vscode.commands.registerCommand(
		'mistral.manage',
		async () => {
			const existing = await context.secrets.get('mistral.apiKey');
			const apiKey = await vscode.window.showInputBox({
				title: 'Mistral API Key',
				prompt: existing ? 'Update your API key' : 'Enter your API key',
				ignoreFocusOut: true,
				password: true,
				value: existing ?? '',
			});

			if (apiKey === undefined) {
				return; // User cancelled
			}

			if (!apiKey.trim()) {
				await context.secrets.delete('mistral.apiKey');
				vscode.window.showInformationMessage('Mistral API key cleared.');
				return;
			}

			await context.secrets.store('mistral.apiKey', apiKey.trim());
			vscode.window.showInformationMessage('Mistral API key saved.');
		}
	);

	context.subscriptions.push(mistralManageCmd);
}

// This method is called when your extension is deactivated
export function deactivate() {}
