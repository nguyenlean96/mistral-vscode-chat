# Mistral VS Code Chat

A VS Code extension that integrates Mistral AI's powerful language models directly into the VS Code Chat interface.

## Features

- **Multiple Mistral Models**: Access various Mistral AI models including Mistral Large 3 and Devstral 2 series
- **Tool Calling Support**: All models support function/tool calling capabilities
- **Secure API Key Management**: Safely store and manage your Mistral API key
- **Seamless Integration**: Works directly with VS Code's native Chat interface

## Supported Models

The extension provides access to the following Mistral AI models:

### Mistral Large 3 Series
- **Mistral Large 3**: Latest version with 256K context window (input + output)
- **Mistral Large 3 (25-12-2025)**: Specific version from December 2025

### Devstral 2 Series
- **Devstral 2**: Full-sized model with advanced capabilities, 256K context window
- **Devstral 2 Medium**: Balanced performance and efficiency, 256K context window
- **Devstral 2 Small**: Lightweight model for faster responses, 256K context window
- **Devstral 2 Small (25-12-2025)**: Specific version from December 2025

**Note**: All models support a 256K token context window, which includes both input and output tokens combined. For the most accurate and up-to-date token limit information, please consult [Mistral's official documentation](https://docs.mistral.ai/).

## Usage

### Setting Up Your API Key

1. Open the Command Palette (`Ctrl+Shift+P` or `Cmd+Shift+P` on Mac)
2. Run the command `Mistral: Manage Mistral Provider`
3. Enter your Mistral AI API key when prompted
4. Your API key will be securely stored in VS Code's secret storage

### Starting a Chat

1. Open the Chat view in VS Code (click the Chat icon in the activity bar)
2. Select "Mistral" from the model dropdown
3. Choose your preferred Mistral model from the list
4. Start chatting with the AI!

### Using Tool Calling

All models support tool calling functionality:
1. Define your tools/functions in your code
2. The AI can automatically call these functions when needed
3. Results are returned to the conversation context

## Requirements

- VS Code 1.103.0 or later
- A valid Mistral AI API Key (get one from [Mistral AI](https://mistral.ai/))

## Installation

1. Install the extension from the VS Code Marketplace
2. Reload VS Code
3. Set up your API key as described above

## Configuration

The extension automatically handles all configuration through VS Code's native settings. No additional configuration files are needed.

## Security

- API keys are stored securely using VS Code's built-in secret storage
- Keys are never stored in plain text or in your project files
- You can clear your API key at any time using the `Mistral: Manage Mistral Provider` command

## Troubleshooting

If you encounter issues:
- Make sure your API key is correct and has not expired
- Check your internet connection
- Verify you're using a supported version of VS Code
- Consult the VS Code output panel for detailed error messages

## Contributing

Contributions are welcome! Please open issues or pull requests on the [GitHub repository](https://github.com/nguyenlean96/mistral-vscode-chat).

## License

This extension is released under the MIT License.