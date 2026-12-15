import type { Component } from 'vue';
import type { FileKind } from '@/files';
import CodeEditor from './CodeEditor.vue';
import MarkdownEditor from './MarkdownEditor.vue';

/** The editor that opens each kind of file. Each one receives the file as its `file` prop. */
export const editors: Record<FileKind, Component> = {
  markdown: MarkdownEditor,
  code: CodeEditor,
};
