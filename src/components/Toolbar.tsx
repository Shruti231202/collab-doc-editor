"use client";

import { type Editor } from "@tiptap/react";

interface ToolbarProps {
  editor: Editor | null;
  canWrite: boolean;
}

export default function Toolbar({ editor, canWrite }: ToolbarProps) {
  if (!editor || !canWrite) return null;

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 bg-white">
      <button
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${
          editor.isActive("bold")
            ? "bg-black text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        B
      </button>
      <button
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={`px-3 py-1.5 rounded-md text-sm font-semibold italic transition-colors ${
          editor.isActive("italic")
            ? "bg-black text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        I
      </button>
      <button
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={`px-3 py-1.5 rounded-md text-sm font-semibold underline transition-colors ${
          editor.isActive("underline")
            ? "bg-black text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        U
      </button>

      <div className="w-px h-5 bg-gray-300 mx-1" />

      <button
        onClick={() =>
          editor.chain().focus().toggleHeading({ level: 1 }).run()
        }
        className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${
          editor.isActive("heading", { level: 1 })
            ? "bg-black text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        H1
      </button>
      <button
        onClick={() =>
          editor.chain().focus().toggleHeading({ level: 2 }).run()
        }
        className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${
          editor.isActive("heading", { level: 2 })
            ? "bg-black text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        H2
      </button>

      <div className="w-px h-5 bg-gray-300 mx-1" />

      <button
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${
          editor.isActive("bulletList")
            ? "bg-black text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        • List
      </button>
      <button
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${
          editor.isActive("orderedList")
            ? "bg-black text-white"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        1. List
      </button>
    </div>
  );
}
