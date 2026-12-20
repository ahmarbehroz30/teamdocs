'use client';

import { useEffect } from 'react';
import { EditorContent, useEditor, type Editor as TiptapEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { ToolbarState } from './Toolbar';

export const EMPTY_TOOLBAR_STATE: ToolbarState = {
  bold: false,
  italic: false,
  underline: false,
  paragraph: true,
  h1: false,
  h2: false,
  bulletList: false,
  orderedList: false,
  canUndo: false,
  canRedo: false,
};

export function readToolbarState(editor: TiptapEditor | null): ToolbarState {
  if (!editor) return EMPTY_TOOLBAR_STATE;
  const h1 = editor.isActive('heading', { level: 1 });
  const h2 = editor.isActive('heading', { level: 2 });
  return {
    bold: editor.isActive('bold'),
    italic: editor.isActive('italic'),
    underline: editor.isActive('underline'),
    paragraph: !h1 && !h2 && editor.isActive('paragraph'),
    h1,
    h2,
    bulletList: editor.isActive('bulletList'),
    orderedList: editor.isActive('orderedList'),
    canUndo: editor.can().undo(),
    canRedo: editor.can().redo(),
  };
}

export interface EditorProps {
  docKey: string;
  initialContent: string;
  editable: boolean;
  onUpdate: (html: string) => void;
  onToolbarStateChange: (state: ToolbarState) => void;
  onEditorReady: (editor: TiptapEditor | null) => void;
}

export function Editor({
  docKey,
  initialContent,
  editable,
  onUpdate,
  onToolbarStateChange,
  onEditorReady,
}: EditorProps) {
  // StarterKit v3 already includes Underline — do not register it separately.
  const editor = useEditor(
    {
      immediatelyRender: false,
      extensions: [
        StarterKit.configure({
          heading: { levels: [1, 2, 3] },
        }),
      ],
      content: initialContent,
      editable,
      editorProps: {
        attributes: {
          class: 'teamdocs-prose',
          'aria-label': editable ? 'Document body' : 'Document body (read-only)',
          role: 'textbox',
          'aria-multiline': 'true',
          'aria-readonly': editable ? 'false' : 'true',
        },
      },
      onUpdate: ({ editor: instance }) => {
        onUpdate(instance.getHTML());
        onToolbarStateChange(readToolbarState(instance));
      },
      onSelectionUpdate: ({ editor: instance }) => {
        onToolbarStateChange(readToolbarState(instance));
      },
      onTransaction: ({ editor: instance }) => {
        onToolbarStateChange(readToolbarState(instance));
      },
    },
    [docKey]
  );

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(editable);
  }, [editor, editable]);

  useEffect(() => {
    onEditorReady(editor);
    onToolbarStateChange(readToolbarState(editor));
    return () => {
      onEditorReady(null);
    };
  }, [editor, onEditorReady, onToolbarStateChange]);

  return <EditorContent editor={editor} />;
}
