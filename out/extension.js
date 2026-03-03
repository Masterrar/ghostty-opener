"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const child_process_1 = require("child_process");
function activate(context) {
    const cmd = vscode.commands.registerCommand('extension.openInGhostty', (uri) => {
        const folderPath = resolveFolderPath(uri);
        if (!folderPath) {
            vscode.window.showErrorMessage('Could not determine the target folder.');
            return;
        }
        const child = (0, child_process_1.spawn)('ghostty', [`--working-directory=${folderPath}`], {
            detached: true,
            stdio: 'ignore',
        });
        child.on('error', (err) => {
            if (err.code === 'ENOENT') {
                vscode.window.showErrorMessage('Ghostty not found. Make sure "ghostty" is installed and available in your PATH.');
            }
            else {
                vscode.window.showErrorMessage(`Failed to launch Ghostty: ${err.message}`);
            }
        });
        child.unref();
    });
    context.subscriptions.push(cmd);
}
function resolveFolderPath(uri) {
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
function deactivate() { }
