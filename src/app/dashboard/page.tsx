"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import FileUpload from "@/components/FileUpload";

interface User {
  id: string;
  email: string;
  name: string;
}

interface Document {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  owner: User;
  shares?: { permission: string }[];
}

interface DocumentsData {
  ownedDocuments: Document[];
  sharedDocuments: Document[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DocumentsData>({
    ownedDocuments: [],
    sharedDocuments: [],
  });
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const router = useRouter();

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await fetch("/api/documents");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const result = await res.json();
      setData(result);
    } catch {
      console.error("Failed to fetch documents");
    } finally {
      setLoading(false);
    }
  }, [router]);

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const result = await res.json();
        setCurrentUser(result.user);
      }
    } catch {
      console.error("Failed to fetch user");
    }
  }, []);

  useEffect(() => {
    fetchUser();
    fetchDocuments();
  }, [fetchUser, fetchDocuments]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setCreating(true);
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle.trim() }),
      });

      if (res.ok) {
        const result = await res.json();
        setNewTitle("");
        router.push(`/editor/${result.document.id}`);
      }
    } catch {
      console.error("Failed to create document");
    } finally {
      setCreating(false);
    }
  }

  async function handleRename(docId: string) {
    if (!editTitle.trim()) return;

    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle.trim() }),
      });

      if (res.ok) {
        setEditingId(null);
        fetchDocuments();
      }
    } catch {
      console.error("Failed to rename document");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-black text-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold">
            Collaborative Editor
          </h1>
          <div className="flex items-center gap-4">
            {currentUser && (
              <span className="text-sm text-gray-300">
                Signed in as <strong className="text-white">{currentUser.name}</strong>
              </span>
            )}
            <button
              onClick={handleLogout}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex gap-4 mb-8">
          <form onSubmit={handleCreate} className="flex gap-2 flex-1">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="New document title..."
              className="flex-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={creating || !newTitle.trim()}
              className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 disabled:opacity-50"
            >
              {creating ? "Creating..." : "Create"}
            </button>
          </form>
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-black"
          >
            Upload File
          </button>
        </div>

        {showUpload && (
          <div className="mb-8">
            <FileUpload
              onUploadComplete={(docId) => {
                setShowUpload(false);
                router.push(`/editor/${docId}`);
              }}
            />
          </div>
        )}

        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            My Documents
            <span className="text-sm font-normal text-gray-500">
              ({data.ownedDocuments.length})
            </span>
          </h2>
          {data.ownedDocuments.length === 0 ? (
            <p className="text-gray-500">No documents yet. Create one above!</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.ownedDocuments.map((doc) => (
                <DocumentCard
                  key={doc.id}
                  doc={doc}
                  isOwner={true}
                  editingId={editingId}
                  editTitle={editTitle}
                  setEditingId={setEditingId}
                  setEditTitle={setEditTitle}
                  onRename={handleRename}
                  onOpen={(id) => router.push(`/editor/${id}`)}
                />
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            Shared with Me
            <span className="text-sm font-normal text-gray-500">
              ({data.sharedDocuments.length})
            </span>
          </h2>
          {data.sharedDocuments.length === 0 ? (
            <p className="text-gray-500">No shared documents.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.sharedDocuments.map((doc) => (
                <DocumentCard
                  key={doc.id}
                  doc={doc}
                  isOwner={false}
                  editingId={editingId}
                  editTitle={editTitle}
                  setEditingId={setEditingId}
                  setEditTitle={setEditTitle}
                  onRename={handleRename}
                  onOpen={(id) => router.push(`/editor/${id}`)}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function DocumentCard({
  doc,
  isOwner,
  editingId,
  editTitle,
  setEditingId,
  setEditTitle,
  onRename,
  onOpen,
}: {
  doc: Document;
  isOwner: boolean;
  editingId: string | null;
  editTitle: string;
  setEditingId: (id: string | null) => void;
  setEditTitle: (title: string) => void;
  onRename: (docId: string) => void;
  onOpen: (id: string) => void;
}) {
  const permission = isOwner
    ? "owner"
    : doc.shares?.[0]?.permission || "view";

  return (
    <div className={`bg-white rounded-lg border border-gray-200 border-l-4 shadow-sm p-4 hover:shadow-md transition-shadow cursor-pointer ${isOwner ? "border-l-black" : "border-l-gray-400"}`}>
      <div
        className="flex justify-between items-start mb-2"
        onClick={() => onOpen(doc.id)}
      >
        {editingId === doc.id ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onRename(doc.id);
            }}
            className="flex-1 mr-2"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={() => onRename(doc.id)}
              autoFocus
              className="w-full p-1 border border-blue-500 rounded text-sm"
            />
          </form>
        ) : (
          <h3
            className="font-medium text-gray-900 truncate flex-1"
            onClick={() => onOpen(doc.id)}
          >
            {doc.title}
          </h3>
        )}
        <span
          className={`text-xs px-2 py-1 rounded-full ml-2 flex-shrink-0 ${
            permission === "owner"
              ? "bg-blue-100 text-blue-800"
              : permission === "edit"
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-800"
          }`}
        >
          {permission}
        </span>
      </div>

      <p
        className="text-sm text-gray-500 mb-3"
        onClick={() => onOpen(doc.id)}
      >
        {isOwner ? "" : `By ${doc.owner.name}`}
        {" · "}
        Updated {new Date(doc.updatedAt).toLocaleDateString()}
      </p>

      <div className="flex gap-2">
        {isOwner && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditingId(doc.id);
                setEditTitle(doc.title);
              }}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Rename
            </button>
            <button
              onClick={() => onOpen(doc.id)}
              className="text-xs text-blue-600 hover:text-blue-800"
            >
              Open
            </button>
          </>
        )}
      </div>
    </div>
  );
}
