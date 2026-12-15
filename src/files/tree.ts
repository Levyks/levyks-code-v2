import type { WorkspaceFile } from './types';

export interface FolderNode {
  type: 'folder';
  key: string;
  name: string;
  children: TreeNode[];
}

export interface FileNode {
  type: 'file';
  key: string;
  name: string;
  file: WorkspaceFile;
}

export type TreeNode = FolderNode | FileNode;

/** Turns flat file paths into a nested tree, folders first and then alphabetically. */
export function buildTree(files: readonly WorkspaceFile[]): TreeNode[] {
  const root: TreeNode[] = [];

  for (const file of files) {
    const folders = file.path.split('/');
    const name = folders.pop()!;
    let siblings = root;
    let key = '';

    for (const folder of folders) {
      key += `${folder}/`;
      siblings = findOrAddFolder(siblings, key, folder).children;
    }
    siblings.push({ type: 'file', key: file.path, name, file });
  }

  return sortNodes(root);
}

function findOrAddFolder(siblings: TreeNode[], key: string, name: string): FolderNode {
  const existing = siblings.find((node): node is FolderNode => node.type === 'folder' && node.key === key);
  if (existing) return existing;

  const folder: FolderNode = { type: 'folder', key, name, children: [] };
  siblings.push(folder);
  return folder;
}

function sortNodes(nodes: TreeNode[]): TreeNode[] {
  for (const node of nodes) if (node.type === 'folder') sortNodes(node.children);
  return nodes.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}
