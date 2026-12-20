'use client';

import {
  Bold,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Pilcrow,
  Redo2,
  Underline,
  Undo2,
} from 'lucide-react';
import { Button } from './Button';

export interface ToolbarState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  paragraph: boolean;
  h1: boolean;
  h2: boolean;
  bulletList: boolean;
  orderedList: boolean;
  canUndo: boolean;
  canRedo: boolean;
}

export interface ToolbarProps {
  state: ToolbarState;
  onToggleBold: () => void;
  onToggleItalic: () => void;
  onToggleUnderline: () => void;
  onSetParagraph: () => void;
  onToggleH1: () => void;
  onToggleH2: () => void;
  onToggleBulletList: () => void;
  onToggleOrderedList: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

function Divider() {
  return <span aria-hidden="true" className="h-5 w-px bg-line mx-1 shrink-0" />;
}

export function Toolbar({
  state,
  onToggleBold,
  onToggleItalic,
  onToggleUnderline,
  onSetParagraph,
  onToggleH1,
  onToggleH2,
  onToggleBulletList,
  onToggleOrderedList,
  onUndo,
  onRedo,
}: ToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Text formatting"
      className="sticky top-[112px] z-20 bg-surface border-b border-line px-3 sm:px-6"
    >
      <div className="mx-auto max-w-[816px] px-4 sm:px-[72px] min-h-11 py-1.5 flex items-center gap-0.5 flex-wrap">
        <Button
          variant="ghost"
          size="icon"
          active={state.bold}
          aria-pressed={state.bold}
          aria-label="Bold"
          title="Bold (Ctrl+B)"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onToggleBold}
        >
          <Bold className="h-4 w-4" strokeWidth={2} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          active={state.italic}
          aria-pressed={state.italic}
          aria-label="Italic"
          title="Italic (Ctrl+I)"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onToggleItalic}
        >
          <Italic className="h-4 w-4" strokeWidth={2} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          active={state.underline}
          aria-pressed={state.underline}
          aria-label="Underline"
          title="Underline (Ctrl+U)"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onToggleUnderline}
        >
          <Underline className="h-4 w-4" strokeWidth={2} />
        </Button>

        <Divider />

        <Button
          variant="ghost"
          size="icon"
          active={state.paragraph}
          aria-pressed={state.paragraph}
          aria-label="Paragraph"
          title="Paragraph (Ctrl+Alt+0)"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onSetParagraph}
        >
          <Pilcrow className="h-4 w-4" strokeWidth={1.9} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          active={state.h1}
          aria-pressed={state.h1}
          aria-label="Heading 1"
          title="Heading 1 (Ctrl+Alt+1)"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onToggleH1}
        >
          <Heading1 className="h-4 w-4" strokeWidth={1.9} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          active={state.h2}
          aria-pressed={state.h2}
          aria-label="Heading 2"
          title="Heading 2 (Ctrl+Alt+2)"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onToggleH2}
        >
          <Heading2 className="h-4 w-4" strokeWidth={1.9} />
        </Button>

        <Divider />

        <Button
          variant="ghost"
          size="icon"
          active={state.bulletList}
          aria-pressed={state.bulletList}
          aria-label="Bullet list"
          title="Bullet list (Ctrl+Shift+8)"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onToggleBulletList}
        >
          <List className="h-4 w-4" strokeWidth={1.9} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          active={state.orderedList}
          aria-pressed={state.orderedList}
          aria-label="Numbered list"
          title="Numbered list (Ctrl+Shift+7)"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onToggleOrderedList}
        >
          <ListOrdered className="h-4 w-4" strokeWidth={1.9} />
        </Button>

        <Divider />

        <Button
          variant="ghost"
          size="icon"
          disabled={!state.canUndo}
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onUndo}
        >
          <Undo2 className="h-4 w-4" strokeWidth={1.9} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          disabled={!state.canRedo}
          aria-label="Redo"
          title="Redo (Ctrl+Shift+Z or Ctrl+Y)"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onRedo}
        >
          <Redo2 className="h-4 w-4" strokeWidth={1.9} />
        </Button>
      </div>
    </div>
  );
}
