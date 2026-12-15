import type { Locale } from '@/i18n/locales';
import { experiences } from './experiences';
import { readme } from './readme';
import { sagui } from './sagui';
import { songquiz } from './songquiz';
import { buildTree } from './tree';
import { trixdb } from './trixdb';
import type { FileId, WorkspaceFile } from './types';

export type { CodeFile, FileId, FileKind, MarkdownFile, PreviewSource, WorkspaceFile } from './types';

/** Every file in the workspace. Adding one here is all it takes to show it in the project tree. */
export const files: readonly WorkspaceFile[] = [readme, experiences, sagui, trixdb, songquiz];

/** The file first-time visitors are guided to. */
export const entryFile: WorkspaceFile = readme;

export const fileTree = buildTree(files);

export function findFile(id: FileId | null): WorkspaceFile | undefined {
  return files.find((file) => file.id === id);
}

export function fileName(file: WorkspaceFile): string {
  return file.path.slice(file.path.lastIndexOf('/') + 1);
}

/** Markdown is written once per language. Code is the same for everyone. */
export function fileSource(file: WorkspaceFile, locale: Locale): string {
  return file.kind === 'markdown' ? file.source[locale] : file.source;
}
