
"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";

type U = {
  id: string;
  name: string;
  email: string;
};

type D = {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  owner: U;
  shares: { user: U }[];
};

export default function Editor({
  doc,
  users,
  currentUser,
  update,
  notice,
}: {
  doc: D;
  users: U[];
  currentUser: U;
  update: (d: any) => void;
  notice: (s: string) => void;
}) {
  const [title, setTitle] = useState(doc.title);
  const [recipient, setRecipient] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function save(data: any) {
    const r = await fetch(`/api/documents/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await r.json();

    if (!r.ok) {
      notice(result.error);
      return;
    }

    update({ ...result, owner: doc.owner, shares: doc.shares });
  }

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: parse(doc.content),
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      if (timer.current) clearTimeout(timer.current);

      timer.current = setTimeout(() => {
        save({ content: JSON.stringify(editor.getJSON()) });
      }, 650);
    },
  });

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function share(e: React.FormEvent) {
    e.preventDefault();

    const r = await fetch("/api/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentId: doc.id,
        email: recipient,
      }),
    });

    const j = await r.json();

    if (!r.ok) {
      notice(j.error);
      return;
    }

    notice("Shared with " + j.sharedWith);
    setRecipient("");
  }

  const owner = doc.ownerId === currentUser.id;

  const toolbar = [
    {
      label: "B",
      action: () => editor?.chain().focus().toggleBold().run(),
      active: editor?.isActive("bold"),
    },
    {
      label: "I",
      action: () => editor?.chain().focus().toggleItalic().run(),
      active: editor?.isActive("italic"),
    },
    {
      label: "U",
      action: () => editor?.chain().focus().toggleUnderline().run(),
      active: editor?.isActive("underline"),
    },
    {
      label: "H1",
      action: () => editor?.chain().focus().toggleHeading({ level: 1 }).run(),
      active: editor?.isActive("heading", { level: 1 }),
    },
    {
      label: "H2",
      action: () => editor?.chain().focus().toggleHeading({ level: 2 }).run(),
      active: editor?.isActive("heading", { level: 2 }),
    },
    {
      label: "• List",
      action: () => editor?.chain().focus().toggleBulletList().run(),
      active: editor?.isActive("bulletList"),
    },
    {
      label: "1. List",
      action: () => editor?.chain().focus().toggleOrderedList().run(),
      active: editor?.isActive("orderedList"),
    },
  ];

  return (
    <div className="editor">
      <div className="dochead">
        <div>
          <input
            aria-label="Document title"
            value={title}
            maxLength={120}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() =>
              title.trim() &&
              title !== doc.title &&
              save({ title: title.trim() })
            }
          />
          <small>
            {owner ? "Owned by you" : `Shared by ${doc.owner.name}`} ·
            Autosave enabled
          </small>
        </div>

        {owner ? (
          <form onSubmit={share}>
            <select
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
            >
              <option value="">Share with…</option>
              {users.map((u) => (
                <option key={u.id} value={u.email}>
                  {u.name}
                </option>
              ))}
            </select>
            <button className="share" type="submit">
              Share
            </button>
          </form>
        ) : (
          <span className="pill">Shared with you</span>
        )}
      </div>

      <div className="paper">
        <nav>
          {toolbar.map((item, i) => (
            <button
              key={i}
              type="button"
              className={item.active ? "on" : ""}
              onClick={item.action}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <EditorContent editor={editor} className="content" />

        <div className="paperfoot">
          Ajaia Docs · Changes save automatically
        </div>
      </div>

      <p className="hint">
        {doc.shares?.length
          ? `Shared with ${doc.shares.map((s) => s.user.name).join(", ")}`
          : "Only you can access this document until you share it."}
      </p>
    </div>
  );
}

function parse(s: string) {
  try {
    const p = JSON.parse(s);
    return p?.type === "doc"
      ? p
      : { type: "doc", content: [{ type: "paragraph" }] };
  } catch {
    return { type: "doc", content: [{ type: "paragraph" }] };
  }
}
