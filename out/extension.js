"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const addToGitignore_1 = require("./addToGitignore");
async function resolveTargetGitignore() {
    const gitignoreFiles = await (0, addToGitignore_1.findGitignoreFiles)();
    if (gitignoreFiles.length === 0) {
        const workspaceRoot = vscode.workspace.workspaceFolders[0].uri;
        const newUri = vscode.Uri.joinPath(workspaceRoot, '.gitignore');
        await vscode.workspace.fs.writeFile(newUri, new Uint8Array());
        return newUri;
    }
    if (gitignoreFiles.length === 1) {
        return gitignoreFiles[0];
    }
    const picked = await vscode.window.showQuickPick(gitignoreFiles.map(uri => vscode.workspace.asRelativePath(uri)));
    if (picked === undefined)
        return undefined;
    return gitignoreFiles.find(uri => vscode.workspace.asRelativePath(uri) === picked);
}
async function activate(context) {
    if (!vscode.workspace.workspaceFolders?.length) {
        vscode.window.showErrorMessage('rcgig requires an open workspace.');
        return;
    }
    const fileDisposable = vscode.commands.registerCommand('rcgig.addToGitignore', async (fileUri) => {
        const targetUri = await resolveTargetGitignore();
        if (!targetUri)
            return;
        const entry = (0, addToGitignore_1.formatEntry)(fileUri, targetUri);
        const result = await (0, addToGitignore_1.appendEntry)(targetUri, entry);
        if (result === 'duplicate') {
            vscode.window.showInformationMessage('Already in .gitignore.');
        }
        else {
            vscode.window.showInformationMessage(`Added ${entry} to ${vscode.workspace.asRelativePath(targetUri)}`);
        }
    });
    const folderDisposable = vscode.commands.registerCommand('rcgig.addFolderToGitignore', async (folderUri) => {
        const targetUri = await resolveTargetGitignore();
        if (!targetUri)
            return;
        const entry = (0, addToGitignore_1.formatFolderEntry)(folderUri, targetUri);
        const result = await (0, addToGitignore_1.appendEntry)(targetUri, entry);
        if (result === 'duplicate') {
            vscode.window.showInformationMessage('Already in .gitignore.');
        }
        else {
            vscode.window.showInformationMessage(`Added ${entry} to ${vscode.workspace.asRelativePath(targetUri)}`);
        }
    });
    context.subscriptions.push(fileDisposable, folderDisposable);
}
function deactivate() { }
