import type { editor as MonacoEditor } from 'monaco-editor';

/**
 * Inserts `text` at the current Monaco cursor/selection, or appends when no editor.
 */
export function insertTextInMonaco(
  editor: MonacoEditor.IStandaloneCodeEditor | null,
  text: string,
  fallbackValue: string,
  onFallback: (next: string) => void,
): void {
  if (!editor) {
    if (!fallbackValue) {
      onFallback(text);
      return;
    }
    const needsNewline = !/\n$/.test(fallbackValue);
    onFallback(`${fallbackValue}${needsNewline ? '\n' : ''}${text}`);
    return;
  }

  const model = editor.getModel();
  if (!model) {
    return;
  }

  const selection = editor.getSelection();
  if (!selection) {
    return;
  }

  editor.executeEdits('email-cms-insert', [
    {
      range: selection,
      text,
      forceMoveMarkers: true,
    },
  ]);
  onFallback(model.getValue());
  editor.focus();
}
