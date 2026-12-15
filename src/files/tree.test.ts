import { expect, it } from 'vitest';
import { buildTree, type TreeNode } from './tree';
import type { WorkspaceFile } from './types';

const file = (path: string): WorkspaceFile => ({ id: path, kind: 'markdown', path, source: { en: '', pt: '' } });
const outline = (nodes: TreeNode[]): unknown[] =>
  nodes.map((node) => (node.type === 'folder' ? { [node.name]: outline(node.children) } : node.name));

it('nests files into shared folders, with folders first', () => {
  const tree = buildTree(['README.md', 'projects/web/b.md', 'about.md', 'projects/a.md'].map(file));
  expect(outline(tree)).toEqual([{ projects: [{ web: ['b.md'] }, 'a.md'] }, 'about.md', 'README.md']);
});
