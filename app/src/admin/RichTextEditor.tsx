import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Image from '@tiptap/extension-image';
import { Color, TextStyle } from '@tiptap/extension-text-style';
import { Placeholder } from '@tiptap/extensions';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Baseline,
  Bold,
  ImagePlus,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
} from 'lucide-react';
import { toast } from 'sonner';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { IMAGE_ACCEPT, uploadImage } from '@/admin/api';
import { isHtmlContent, plainTextToHtml } from '@/lib/rich-text';

const TEXT_COLORS = [
  { label: 'GSC blue', value: '#2733AD' },
  { label: 'GSC gold', value: '#B7860B' },
  { label: 'Dark gray', value: '#3D3D3D' },
  { label: 'Gray', value: '#767676' },
  { label: 'Red', value: '#DC2626' },
  { label: 'Green', value: '#15803D' },
  { label: 'Purple', value: '#7C3AED' },
  { label: 'Teal', value: '#0F766E' },
];

const BLOCK_TYPES = [
  { value: 'p', label: 'Paragraph' },
  { value: 'h1', label: 'Heading 1' },
  { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' },
  { value: 'h4', label: 'Heading 4' },
  { value: 'h5', label: 'Heading 5' },
  { value: 'h6', label: 'Heading 6' },
] as const;

type Level = 1 | 2 | 3 | 4 | 5 | 6;

/** Accepts http(s), mailto, tel and site-relative links; adds https:// to bare domains. */
function normalizeLink(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  if (/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(value)) return value;
  if (/^[a-z]+:/i.test(value)) return null; // javascript:, data:, ...
  if (/^[^\s/]+\.[^\s]+$/.test(value)) return `https://${value}`;
  return null;
}

function ToolbarButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // Keep the text selection in the editor when clicking toolbar buttons.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
        active ? 'bg-gsc-blue text-white' : 'text-gsc-dark-gray hover:bg-white hover:text-gsc-blue'
      }`}
    >
      {children}
    </button>
  );
}

const Divider = () => <span className="mx-1 h-6 w-px bg-gsc-border-gray" aria-hidden="true" />;

function LinkButton({ editor, active }: { editor: Editor; active: boolean }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [newTab, setNewTab] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const openPopover = (next: boolean) => {
    if (next) {
      const attrs = editor.getAttributes('link') as { href?: string; target?: string | null };
      setUrl(attrs.href ?? '');
      setNewTab(attrs.href ? attrs.target === '_blank' : true);
      setError(null);
    }
    setOpen(next);
  };

  const apply = () => {
    if (!url.trim()) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      setOpen(false);
      return;
    }
    const href = normalizeLink(url);
    if (!href) {
      setError('Enter a web address like https://example.com, an email (mailto:), or a page on this site (/contact).');
      return;
    }
    const target = newTab ? '_blank' : null;
    const { empty } = editor.state.selection;
    if (empty && !editor.isActive('link')) {
      editor
        .chain()
        .focus()
        .insertContent({ type: 'text', text: url.trim(), marks: [{ type: 'link', attrs: { href, target } }] })
        .run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href, target }).run();
    }
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={openPopover}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title="Insert/edit link"
          aria-label="Insert/edit link"
          aria-pressed={active}
          onMouseDown={(event) => event.preventDefault()}
          className={`inline-flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 transition-colors ${
            active ? 'bg-gsc-blue text-white' : 'text-gsc-dark-gray hover:bg-white hover:text-gsc-blue'
          }`}
        >
          <LinkIcon className="h-4 w-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 bg-white p-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            apply();
          }}
          className="space-y-3"
        >
          <label className="block font-inter text-xs font-semibold text-gsc-dark-gray" htmlFor="rte-link-url">
            Link address
          </label>
          <input
            id="rte-link-url"
            autoFocus
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://"
            className="w-full rounded-lg border border-gsc-border-gray px-3 py-2 font-inter text-sm focus:border-gsc-blue focus:outline-none focus:ring-2 focus:ring-gsc-blue/20"
          />
          <label className="flex items-center gap-2 font-inter text-xs text-gsc-dark-gray">
            <input type="checkbox" checked={newTab} onChange={(event) => setNewTab(event.target.checked)} className="h-4 w-4 accent-gsc-blue" />
            Open link in a new tab
          </label>
          {error && <p className="font-inter text-xs text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="admin-btn-secondary px-4 py-1.5" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="admin-btn-primary px-4 py-2">
              {active ? 'Update' : 'Add link'}
            </button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

function ColorButton({ editor, color }: { editor: Editor; color: string | null }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          title="Text colour"
          aria-label="Text colour"
          onMouseDown={(event) => event.preventDefault()}
          className="inline-flex h-8 min-w-8 flex-col items-center justify-center rounded-md px-1.5 text-gsc-dark-gray transition-colors hover:bg-white hover:text-gsc-blue"
        >
          <Baseline className="h-4 w-4" />
          <span className="-mt-0.5 h-1 w-4 rounded-full" style={{ backgroundColor: color ?? '#3D3D3D' }} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 bg-white p-3">
        <p className="mb-2 font-inter text-xs font-semibold text-gsc-dark-gray">Text colour</p>
        <div className="grid grid-cols-4 gap-2">
          {TEXT_COLORS.map((option) => (
            <button
              key={option.value}
              type="button"
              title={option.label}
              aria-label={option.label}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                editor.chain().focus().setColor(option.value).run();
                setOpen(false);
              }}
              className={`h-8 w-full rounded-md border-2 ${color?.toLowerCase() === option.value.toLowerCase() ? 'border-gsc-dark-gray' : 'border-transparent'}`}
              style={{ backgroundColor: option.value }}
            />
          ))}
        </div>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            editor.chain().focus().unsetColor().run();
            setOpen(false);
          }}
          className="mt-3 w-full rounded-md border border-gsc-border-gray py-1.5 font-inter text-xs font-semibold text-gsc-dark-gray hover:bg-gsc-light-gray"
        >
          Default colour
        </button>
      </PopoverContent>
    </Popover>
  );
}

function Toolbar({ editor, folder }: { editor: Editor; folder: 'opportunities' | 'blog' }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      let block = 'p';
      for (const level of [1, 2, 3, 4, 5, 6] as Level[]) {
        if (e.isActive('heading', { level })) block = `h${level}`;
      }
      return {
        block,
        bold: e.isActive('bold'),
        italic: e.isActive('italic'),
        underline: e.isActive('underline'),
        strike: e.isActive('strike'),
        bulletList: e.isActive('bulletList'),
        orderedList: e.isActive('orderedList'),
        blockquote: e.isActive('blockquote'),
        link: e.isActive('link'),
        align: (['center', 'right', 'justify'] as const).find((a) => e.isActive({ textAlign: a })) ?? 'left',
        color: (e.getAttributes('textStyle').color as string | undefined) ?? null,
        canUndo: e.can().undo(),
        canRedo: e.can().redo(),
        canIndent: e.can().sinkListItem('listItem'),
        canOutdent: e.can().liftListItem('listItem'),
      };
    },
  });

  const setBlock = (value: string) => {
    const chain = editor.chain().focus();
    if (value === 'p') {
      chain.setParagraph().run();
    } else {
      chain.setHeading({ level: Number(value.slice(1)) as Level }).run();
    }
  };

  const handleImage = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, folder);
      editor.chain().focus().setImage({ src: url, alt: '' }).run();
      toast.success('Image inserted.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-gsc-border-gray bg-gsc-light-gray px-2 py-1.5" role="toolbar" aria-label="Formatting">
      <select
        aria-label="Paragraph style"
        title="Paragraph style"
        value={state.block}
        onChange={(event) => setBlock(event.target.value)}
        className="mr-1 h-8 rounded-md border border-gsc-border-gray bg-white px-2 font-inter text-sm text-gsc-dark-gray focus:border-gsc-blue focus:outline-none"
      >
        {BLOCK_TYPES.map((type) => (
          <option key={type.value} value={type.value}>{type.label}</option>
        ))}
      </select>
      <ToolbarButton label="Bold (Ctrl+B)" active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
        <Bold className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Italic (Ctrl+I)" active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <Italic className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Underline (Ctrl+U)" active={state.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <Underline className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Strikethrough" active={state.strike} onClick={() => editor.chain().focus().toggleStrike().run()}>
        <Strikethrough className="h-4 w-4" />
      </ToolbarButton>
      <ColorButton editor={editor} color={state.color} />
      <Divider />
      <ToolbarButton label="Bulleted list" active={state.bulletList} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <List className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Numbered list" active={state.orderedList} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrdered className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Decrease indent" disabled={!state.canOutdent} onClick={() => editor.chain().focus().liftListItem('listItem').run()}>
        <IndentDecrease className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Increase indent" disabled={!state.canIndent} onClick={() => editor.chain().focus().sinkListItem('listItem').run()}>
        <IndentIncrease className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Blockquote" active={state.blockquote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        <Quote className="h-4 w-4" />
      </ToolbarButton>
      <Divider />
      <ToolbarButton label="Align left" active={state.align === 'left'} onClick={() => editor.chain().focus().setTextAlign('left').run()}>
        <AlignLeft className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Align center" active={state.align === 'center'} onClick={() => editor.chain().focus().setTextAlign('center').run()}>
        <AlignCenter className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Align right" active={state.align === 'right'} onClick={() => editor.chain().focus().setTextAlign('right').run()}>
        <AlignRight className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Justify" active={state.align === 'justify'} onClick={() => editor.chain().focus().setTextAlign('justify').run()}>
        <AlignJustify className="h-4 w-4" />
      </ToolbarButton>
      <Divider />
      <LinkButton editor={editor} active={state.link} />
      <ToolbarButton label="Remove link" disabled={!state.link} onClick={() => editor.chain().focus().extendMarkRange('link').unsetLink().run()}>
        <Unlink className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Insert image" disabled={uploading} onClick={() => fileInput.current?.click()}>
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
      </ToolbarButton>
      <ToolbarButton label="Horizontal line" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        <Minus className="h-4 w-4" />
      </ToolbarButton>
      <Divider />
      <ToolbarButton label="Clear formatting" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().unsetTextAlign().run()}>
        <RemoveFormatting className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Undo (Ctrl+Z)" disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()}>
        <Undo2 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Redo (Ctrl+Y)" disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()}>
        <Redo2 className="h-4 w-4" />
      </ToolbarButton>
      <input
        ref={fileInput}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => void handleImage(event.target.files?.[0])}
      />
    </div>
  );
}

function toEditorHtml(value: string): string {
  return isHtmlContent(value) ? value : plainTextToHtml(value);
}

/**
 * WordPress-style visual editor. The value is HTML ('' when empty); it is
 * sanitised again whenever it is shown on the public site.
 */
export default function RichTextEditor({
  id,
  value,
  onChange,
  folder,
  placeholder = 'Start writing...',
  invalid = false,
  minHeight = 320,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  folder: 'opportunities' | 'blog';
  placeholder?: string;
  invalid?: boolean;
  minHeight?: number;
}) {
  const [mode, setMode] = useState<'visual' | 'html'>('visual');
  const [htmlDraft, setHtmlDraft] = useState('');
  const lastValue = useRef(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        codeBlock: false,
        code: false,
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: 'https',
          HTMLAttributes: { target: null, rel: null, class: null },
          isAllowedUri: (url) => normalizeLink(url) !== null,
        },
      }),
      TextStyle,
      Color,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Image.configure({ inline: false, allowBase64: false }),
      Placeholder.configure({ placeholder }),
    ],
    content: toEditorHtml(value),
    editorProps: {
      attributes: {
        id,
        class: 'gsc-prose rte-content px-5 py-4 focus:outline-none',
        style: `min-height: ${minHeight}px`,
        'aria-multiline': 'true',
        role: 'textbox',
      },
    },
    onUpdate: ({ editor: e }) => {
      const html = e.isEmpty ? '' : e.getHTML();
      lastValue.current = html;
      onChangeRef.current(html);
    },
  });

  // Load new content when the form is reset (e.g. after the record loads).
  useEffect(() => {
    if (!editor || mode === 'html' || value === lastValue.current) return;
    lastValue.current = value;
    editor.commands.setContent(toEditorHtml(value), { emitUpdate: false });
  }, [editor, value, mode]);

  useEffect(() => {
    editor?.setOptions({
      editorProps: {
        attributes: {
          id,
          class: 'gsc-prose rte-content px-5 py-4 focus:outline-none',
          style: `min-height: ${minHeight}px`,
          'aria-multiline': 'true',
          'aria-invalid': invalid ? 'true' : 'false',
          role: 'textbox',
        },
      },
    });
  }, [editor, id, invalid, minHeight]);

  const switchMode = (next: 'visual' | 'html') => {
    if (!editor || next === mode) return;
    if (next === 'html') {
      setHtmlDraft(editor.isEmpty ? '' : editor.getHTML());
    } else {
      editor.commands.setContent(htmlDraft, { emitUpdate: false });
      const html = editor.isEmpty ? '' : editor.getHTML();
      lastValue.current = html;
      onChangeRef.current(html);
    }
    setMode(next);
  };

  const words = editor ? editor.getText().split(/\s+/).filter(Boolean).length : 0;
  const tabClasses = (active: boolean) =>
    `rounded-t-md border border-b-0 px-3 py-1.5 font-inter text-xs font-semibold transition-colors ${
      active ? 'border-gsc-border-gray bg-gsc-light-gray text-gsc-blue' : 'border-transparent text-gsc-medium-gray hover:text-gsc-blue'
    }`;

  return (
    <div>
      <div className="flex justify-end gap-1" role="tablist" aria-label="Editor mode">
        <button type="button" role="tab" aria-selected={mode === 'visual'} className={tabClasses(mode === 'visual')} onClick={() => switchMode('visual')}>
          Visual
        </button>
        <button type="button" role="tab" aria-selected={mode === 'html'} className={tabClasses(mode === 'html')} onClick={() => switchMode('html')}>
          HTML
        </button>
      </div>
      <div className={`overflow-hidden rounded-lg rounded-tr-none border bg-white ${invalid ? 'border-red-500' : 'border-gsc-border-gray'}`}>
        {editor && mode === 'visual' && <Toolbar editor={editor} folder={folder} />}
        <div className={mode === 'visual' ? '' : 'hidden'}>
          <EditorContent editor={editor} />
        </div>
        {mode === 'html' && (
          <textarea
            aria-label="HTML source"
            value={htmlDraft}
            onChange={(event) => {
              setHtmlDraft(event.target.value);
              lastValue.current = event.target.value;
              onChangeRef.current(event.target.value);
            }}
            spellCheck={false}
            className="block w-full resize-y border-0 bg-white px-4 py-3 font-mono text-xs leading-relaxed text-gsc-dark-gray focus:outline-none"
            style={{ minHeight: minHeight + 48 }}
          />
        )}
        <div className="flex justify-between border-t border-gsc-border-gray bg-gsc-light-gray px-3.5 py-1.5 font-inter text-xs text-gsc-medium-gray">
          <span>{mode === 'visual' ? 'Tip: select text, then use the toolbar. Paste from Word or Google Docs keeps formatting.' : 'Unsupported tags are removed when you switch back to Visual.'}</span>
          <span>{words} words</span>
        </div>
      </div>
    </div>
  );
}
