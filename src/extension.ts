import * as vscode from 'vscode';
import { spawn } from 'child_process';

export function activate(context: vscode.ExtensionContext) {
  const cmd = vscode.commands.registerCommand(
    'extension.openInGhostty',
    (uri?: vscode.Uri) => {
      const folderPath = resolveFolderPath(uri);
      if (!folderPath) {
        vscode.window.showErrorMessage('Could not determine the target folder.');
        return;
      }

      const child = spawn('ghostty', [`--working-directory=${folderPath}`], {
        detached: true,
        stdio: 'ignore',
      });

      child.on('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'ENOENT') {
          vscode.window.showErrorMessage(
            'Ghostty not found. Make sure "ghostty" is installed and available in your PATH.'
          );
        } else {
          vscode.window.showErrorMessage(`Failed to launch Ghostty: ${err.message}`);
        }
      });

      child.unref();
    }
  );

  context.subscriptions.push(cmd);
}

function resolveFolderPath(uri?: vscode.Uri): string | undefined {
  // Primary: URI passed directly from the Explorer context menu click
  if (uri) {
    return uri.fsPath;
  }

  // Fallback: active text editor's workspace folder
  const editor = vscode.window.activeTextEditor;
  if (editor) {
    const wsFolder = vscode.workspace.getWorkspaceFolder(editor.document.uri);
    if (wsFolder) {
      return wsFolder.uri.fsPath;
    }
  }

  // Last resort: first workspace folder
  const folders = vscode.workspace.workspaceFolders;
  if (folders && folders.length > 0) {
    return folders[0].uri.fsPath;
  }

  return undefined;
}

export function deactivate() {}
