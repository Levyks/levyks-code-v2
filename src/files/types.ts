import type { Component } from 'vue';
import type { CodeLanguage } from '@/code/highlight';
import type { MessageKey } from '@/i18n';
import type { Locale } from '@/i18n/locales';
import type { Typo } from '@/playback/keystrokes';

export type FileId = string;

interface WorkspaceFileBase {
  id: FileId;
  /** Path from the workspace root. Folders in the tree are derived from it. */
  path: string;
  preview?: PreviewSource;
}

/** Something to see or try, shown beside the file. */
export interface PreviewSource {
  title: MessageKey;
  /** Called once the file is on screen, so heavy previews cost nothing until then. */
  load: () => Promise<{ default: Component }>;
  links: { label: string; href: string }[];
}

export interface MarkdownFile extends WorkspaceFileBase {
  kind: 'markdown';
  source: Record<Locale, string>;
  /** When present, the file types itself the first time it is opened. */
  performance?: { typos: Record<Locale, Typo[]> };
}

export interface CodeFile extends WorkspaceFileBase {
  kind: 'code';
  language: CodeLanguage;
  source: string;
}

/** To support a new kind of file, add it to this union and give it an editor in `editor/editors.ts`. */
export type WorkspaceFile = MarkdownFile | CodeFile;
export type FileKind = WorkspaceFile['kind'];
