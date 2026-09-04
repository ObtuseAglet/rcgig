import * as vscode from 'vscode'
import { findGitignoreFiles, formatEntry, formatFolderEntry, appendEntry } from './addToGitignore'

async function resolveTargetGitignore(): Promise<vscode.Uri | undefined> {
  const gitignoreFiles = await findGitignoreFiles()

  if (gitignoreFiles.length === 0) {
    const workspaceRoot = vscode.workspace.workspaceFolders![0].uri
    const newUri = vscode.Uri.joinPath(workspaceRoot, '.gitignore')
    await vscode.workspace.fs.writeFile(newUri, new Uint8Array())
    return newUri
  }

  if (gitignoreFiles.length === 1) {
    return gitignoreFiles[0]
  }

  const picked = await vscode.window.showQuickPick(
    gitignoreFiles.map(uri => vscode.workspace.asRelativePath(uri))
  )
  if (picked === undefined) return undefined

  return gitignoreFiles.find(uri => vscode.workspace.asRelativePath(uri) === picked)!
}

export async function activate(context: vscode.ExtensionContext) {
  if (!vscode.workspace.workspaceFolders?.length) {
    vscode.window.showErrorMessage('rcgig requires an open workspace.')
    return
  }

  const fileDisposable = vscode.commands.registerCommand(
    'rcgig.addToGitignore',
    async (fileUri: vscode.Uri) => {
      const targetUri = await resolveTargetGitignore()
      if (!targetUri) return

      const entry = formatEntry(fileUri, targetUri)
      const result = await appendEntry(targetUri, entry)

      if (result === 'duplicate') {
        vscode.window.showInformationMessage('Already in .gitignore.')
      } else {
        vscode.window.showInformationMessage(
          `Added ${entry} to ${vscode.workspace.asRelativePath(targetUri)}`
        )
      }
    }
  )

  const folderDisposable = vscode.commands.registerCommand(
    'rcgig.addFolderToGitignore',
    async (folderUri: vscode.Uri) => {
      const targetUri = await resolveTargetGitignore()
      if (!targetUri) return

      const entry = formatFolderEntry(folderUri, targetUri)
      const result = await appendEntry(targetUri, entry)

      if (result === 'duplicate') {
        vscode.window.showInformationMessage('Already in .gitignore.')
      } else {
        vscode.window.showInformationMessage(
          `Added ${entry} to ${vscode.workspace.asRelativePath(targetUri)}`
        )
      }
    }
  )

  context.subscriptions.push(fileDisposable, folderDisposable)
}

export function deactivate() {}
