'use client';

import { useEffect, type ReactNode } from 'react';
import { EditorContent, useEditor, useEditorState, type Editor as TiptapEditor } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, Underline } from 'lucide-react';
import { countWords } from '@/lib/utils';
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
  onWordCountChange: (count: number) => void;
}

export function Editor({
  docKey,
  initialContent,
  editable,
  onUpdate,
  onToolbarStateChange,
  onEditorReady,
  onWordCountChange,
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
        onWordCountChange(countWords(instance.getText()));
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
    if (editor) onWordCountChange(countWords(editor.getText()));
    return () => {
      onEditorReady(null);
    };
  }, [editor, onEditorReady, onToolbarStateChange, onWordCountChange]);

  const marks = useEditorState({
    editor,
    selector: ({ editor: instance }) => ({
      bold: instance?.isActive('bold') ?? false,
      italic: instance?.isActive('italic') ?? false,
      underline: instance?.isActive('underline') ?? false,
    }),
  });

  const bubbleButton = (
    label: string,
    active: boolean,
    run: () => void,
    icon: ReactNode
  ) => (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={run}
      className={[
        'h-8 w-8 inline-flex items-center justify-center rounded-[6px] cursor-pointer transition-colors',
        active ? 'bg-white/20 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white',
      ].join(' ')}
    >
      {icon}
    </button>
  );

  return (
    <>
      {editor && editable && (
        <BubbleMenu
          editor={editor}
          options={{ placement: 'top', offset: 8 }}
          className="flex items-center gap-0.5 rounded-[8px] bg-ink p-1 td-menu-enter"
        >
          {bubbleButton('Bold (Ctrl+B)', marks?.bold ?? false, () => editor.chain().focus().toggleBold().run(), <Bold className="h-4 w-4" strokeWidth={2} />)}
          {bubbleButton('Italic (Ctrl+I)', marks?.italic ?? false, () => editor.chain().focus().toggleItalic().run(), <Italic className="h-4 w-4" strokeWidth={2} />)}
          {bubbleButton('Underline (Ctrl+U)', marks?.underline ?? false, () => editor.chain().focus().toggleUnderline().run(), <Underline className="h-4 w-4" strokeWidth={2} />)}
        </BubbleMenu>
      )}
      <EditorContent editor={editor} />
    </>
  );
}
