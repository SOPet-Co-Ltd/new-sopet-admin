import { describe, expect, it, vi } from 'vitest';
import type { editor as MonacoEditor } from 'monaco-editor';
import { insertTextInMonaco } from '@/lib/email-cms/monaco-insert';

describe('insertTextInMonaco', () => {
  it('appends to fallback value when editor is null', () => {
    const onFallback = vi.fn();
    insertTextInMonaco(null, '{{x}}', '<p>a</p>', onFallback);
    expect(onFallback).toHaveBeenCalledWith('<p>a</p>\n{{x}}');
  });

  it('syncs model value after edit when editor is present', () => {
    const onFallback = vi.fn();
    const editor = {
      getModel: () => ({ getValue: () => 'next-value' }),
      getSelection: () => ({ startLineNumber: 1, startColumn: 1, endLineNumber: 1, endColumn: 1 }),
      executeEdits: vi.fn(),
      focus: vi.fn(),
    } as unknown as MonacoEditor.IStandaloneCodeEditor;

    insertTextInMonaco(editor, '{{y}}', 'ignored', onFallback);

    expect(editor.executeEdits).toHaveBeenCalled();
    expect(onFallback).toHaveBeenCalledWith('next-value');
  });
});
