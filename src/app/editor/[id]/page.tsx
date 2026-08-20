"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import DocumentEditor from "@/components/Editor";
import ShareDialog from "@/components/ShareDialog";

interface Document {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  owner: { id: string; name: string; email: string };
  shares: { id: string; permission: string; user: { id: string; name: string; email: string } }[];
}

export default function EditorPage() {
  const router = useRouter();
  const params = useParams();
  const docId = params.id as string;

  const [document, setDocument] = useState<Document | null>(null);
  const [permission, setPermission] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [editingTitle, setEditingTitle] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [showShare, setShowShare] = useState(false);

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingContentRef = useRef<string | null>(null);

  const fetchDocument = useCallback(async () => {
    try {
      const res = await fetch(`/api/documents/${docId}`);
      if (res.status === 403) {
        setError("You don't have access to this document");
        return;
      }
      if (res.status === 404) {
        setError("Document not found");
        return;
      }
      if (!res.ok) {
        setError("Failed to load document");
        return;
      }
      const data = await res.json();
      setDocument(data.document);
      setPermission(data.permission);
      setTitle(data.document.title);
    } catch {
      setError("Failed to load document");
    } finally {
      setLoading(false);
    }
  }, [docId]);

  useEffect(() => {
    fetchDocument();
  }, [fetchDocument]);

  const saveDocument = useCallback(async (content?: string) => {
    if (!document) return;

    setSaveStatus("saving");
    try {
      const body: Record<string, string> = {};
      if (content) body.content = content;
      if (title !== document.title) body.title = title;

      const res = await fetch(`/api/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus("idle"), 2000);
      } else {
        setSaveStatus("idle");
      }
    } catch {
      setSaveStatus("idle");
    }
  }, [document, docId, title]);

  const handleContentUpdate = useCallback((content: string) => {
    pendingContentRef.current = content;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      if (pendingContentRef.current) {
        saveDocument(pendingContentRef.current);
        pendingContentRef.current = null;
      }
    }, 2000);
  }, [saveDocument]);

  const handleSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    if (pendingContentRef.current) {
      saveDocument(pendingContentRef.current);
      pendingContentRef.current = null;
    } else {
      saveDocument();
    }
  }, [saveDocument]);

  const handleTitleSave = useCallback(async () => {
    if (!title.trim() || title === document?.title) {
      setTitle(document?.title || "");
      setEditingTitle(false);
      return;
    }

    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      });

      if (res.ok) {
        setDocument((prev) => (prev ? { ...prev, title: title.trim() } : null));
      } else {
        setTitle(document?.title || "");
      }
    } catch {
      setTitle(document?.title || "");
    }
    setEditingTitle(false);
  }, [title, document, docId]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading document...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">{error}</h2>
          <button
            onClick={() => router.push("/dashboard")}
            className="text-blue-600 hover:text-blue-800"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!document) return null;

  const canWrite = permission === "owner" || permission === "edit";
  const isOwner = permission === "owner";

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-black text-white">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/dashboard")}
              className="text-gray-400 hover:text-white transition-colors"
            >
              ← Dashboard
            </button>
            {editingTitle ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleTitleSave();
                }}
              >
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleTitleSave}
                  autoFocus
                  className="text-xl font-bold border-b-2 border-blue-500 outline-none"
                />
              </form>
            ) : (
              <h1
                className={`text-xl font-bold ${
                  canWrite ? "cursor-pointer hover:text-blue-600" : ""
                }`}
                onClick={() => canWrite && setEditingTitle(true)}
              >
                {document.title}
                {!canWrite && (
                  <span className="text-sm font-normal text-gray-500 ml-2">
                    (View Only)
                  </span>
                )}
              </h1>
            )}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">
              {isOwner ? "Owner" : `By ${document.owner.name}`}
            </span>

            {saveStatus === "saving" && (
              <span className="text-sm text-gray-300">Saving...</span>
            )}
            {saveStatus === "saved" && (
              <span className="text-sm text-gray-300">Saved</span>
            )}

            {canWrite && (
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 text-sm"
              >
                Save
              </button>
            )}

            {isOwner && (
              <button
                onClick={() => setShowShare(true)}
                className="px-4 py-2 bg-white text-black rounded-md hover:bg-gray-200 text-sm"
              >
                Share
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <DocumentEditor
          content={document.content}
          onUpdate={handleContentUpdate}
          canWrite={canWrite}
        />
      </main>

      {isOwner && (
        <ShareDialog
          documentId={docId}
          isOpen={showShare}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
}
