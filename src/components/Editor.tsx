"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import Toolbar from "./Toolbar";
import { useEffect, useRef, useReducer } from "react";

interface EditorProps {
  content: string;
  onUpdate: (content: string) => void;
  canWrite: boolean;
}

export default function DocumentEditor({
  content,
  onUpdate,
  canWrite,
}: EditorProps) {
  const isInitialLoad = useRef(true);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const [, forceUpdate] = useReducer((x: number) => x + 1, 0);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({
        placeholder: "Start typing...",
      }),
    ],
    content: JSON.parse(content || '{"type":"doc","content":[{"type":"paragraph"}]}'),
    editable: canWrite,
    onUpdate: ({ editor }) => {
      if (!isInitialLoad.current) {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
          onUpdate(JSON.stringify(editor.getJSON()));
        }, 500);
      }
    },
    onTransaction: () => forceUpdate(),
    editorProps: {
      attributes: {
        class: "prose prose-sm sm:prose-base lg:prose-lg xl:prose-2xl focus:outline-none min-h-[400px] p-4",
      },
    },
  });

  useEffect(() => {
    if (editor && isInitialLoad.current) {
      isInitialLoad.current = false;
    }
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [editor]);

  useEffect(() => {
    if (editor && content) {
      try {
        const newContent = JSON.parse(content);
        const currentContent = JSON.stringify(editor.getJSON());
        if (content !== currentContent) {
          editor.commands.setContent(newContent);
        }
      } catch {
        console.error("Failed to parse content");
      }
    }
  }, [content, editor]);

  return (
    <div className="border rounded-lg overflow-hidden bg-white">
      <Toolbar editor={editor} canWrite={canWrite} />
      <EditorContent editor={editor} />
    </div>
  );
}
