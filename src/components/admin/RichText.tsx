"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import { Node, mergeAttributes } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { useRef, useState } from "react";
import { uploadMedia } from "./upload";

/** Video embeds (YouTube, Vimeo) and uploaded video files. The server keeps only allowed hosts. */
const Embed = Node.create({
  name: "embed", group: "block", atom: true,
  addAttributes: () => ({ src: { default: null } }),
  parseHTML: () => [{ tag: "iframe[src]" }],
  renderHTML: ({ HTMLAttributes }) => ["iframe", mergeAttributes(HTMLAttributes, { title: "Video", loading: "lazy", allowfullscreen: "true", allow: "encrypted-media; picture-in-picture" })],
});
const Video = Node.create({
  name: "video", group: "block", atom: true,
  addAttributes: () => ({ src: { default: null } }),
  parseHTML: () => [{ tag: "video[src]" }],
  renderHTML: ({ HTMLAttributes }) => ["video", mergeAttributes(HTMLAttributes, { controls: "true" })],
});

function embedUrl(u: string): string | null {
  const yt = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = u.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

export default function RichText({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true } }), Image, Embed, Video],
    content: value || "",
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: { attributes: { class: "prose adm-prose" } },
  });
  if (!editor) return <div className="adm-rte"><div className="adm-prose">Loading editor…</div></div>;

  const B = ({ on, run, children, label }: { on?: boolean; run: () => void; children: React.ReactNode; label: string }) => (
    <button type="button" aria-label={label} title={label} aria-pressed={!!on} className={on ? "on" : ""} onMouseDown={(e) => e.preventDefault()} onClick={run}>{children}</button>
  );
  const c = () => editor.chain().focus();
  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setErr("");
    try {
      for (const f of Array.from(files)) {
        const url = await uploadMedia(f);
        if (f.type.startsWith("video/")) c().insertContent({ type: "video", attrs: { src: url } }).run();
        else c().setImage({ src: url, alt: prompt("Describe this image (for screen readers and search):", "") || "" }).run();
      }
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  return (
    <div className="adm-rte">
      <div className="adm-rte-bar" role="toolbar" aria-label="Formatting">
        <B label="Paragraph" on={editor.isActive("paragraph")} run={() => c().setParagraph().run()}>¶</B>
        <B label="Heading" on={editor.isActive("heading", { level: 2 })} run={() => c().toggleHeading({ level: 2 }).run()}>H2</B>
        <B label="Subheading" on={editor.isActive("heading", { level: 3 })} run={() => c().toggleHeading({ level: 3 }).run()}>H3</B>
        <span className="sep" />
        <B label="Bold" on={editor.isActive("bold")} run={() => c().toggleBold().run()}><b>B</b></B>
        <B label="Italic" on={editor.isActive("italic")} run={() => c().toggleItalic().run()}><i>I</i></B>
        <B label="Quotation" on={editor.isActive("blockquote")} run={() => c().toggleBlockquote().run()}>“ ”</B>
        <B label="Bulleted list" on={editor.isActive("bulletList")} run={() => c().toggleBulletList().run()}>• —</B>
        <B label="Numbered list" on={editor.isActive("orderedList")} run={() => c().toggleOrderedList().run()}>1.</B>
        <B label="Link" on={editor.isActive("link")} run={() => { const u = prompt("Link address (https://…)", editor.getAttributes("link").href || ""); if (u === null) return; if (!u) c().unsetLink().run(); else c().setLink({ href: u }).run(); }}>Link</B>
        <span className="sep" />
        <B label="Insert image or video file" run={() => file.current?.click()}>{busy ? "Uploading…" : "Image"}</B>
        <B label="Embed YouTube or Vimeo" run={() => { const u = prompt("YouTube or Vimeo address"); if (!u) return; const src = embedUrl(u); if (!src) return setErr("Only YouTube and Vimeo links can be embedded."); c().insertContent({ type: "embed", attrs: { src } }).run(); }}>Video</B>
        <B label="Divider" run={() => c().setHorizontalRule().run()}>—</B>
        <span className="sep" />
        <B label="Undo" run={() => c().undo().run()}>↶</B>
        <B label="Redo" run={() => c().redo().run()}>↷</B>
        <input ref={file} type="file" hidden multiple accept="image/*,video/mp4,video/webm" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
      </div>
      <EditorContent editor={editor} />
      {err && <p className="adm-err">{err}</p>}
    </div>
  );
}
