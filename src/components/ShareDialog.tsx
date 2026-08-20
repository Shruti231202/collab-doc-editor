"use client";

import { useState, useEffect, useCallback } from "react";

interface Share {
  id: string;
  permission: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

interface ShareDialogProps {
  documentId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function ShareDialog({
  documentId,
  isOpen,
  onClose,
}: ShareDialogProps) {
  const [shares, setShares] = useState<Share[]>([]);
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState<"view" | "edit">("view");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchShares = useCallback(async () => {
    try {
      const res = await fetch(`/api/documents/${documentId}/share`);
      if (res.ok) {
        const data = await res.json();
        setShares(data.shares || []);
      }
    } catch {
      console.error("Failed to fetch shares");
    }
  }, [documentId]);

  useEffect(() => {
    if (isOpen) {
      fetchShares();
    }
  }, [isOpen, documentId, fetchShares]);

  async function handleShare(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/documents/${documentId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, permission }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to share");
      }

      setEmail("");
      fetchShares();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to share");
    } finally {
      setLoading(false);
    }
  }

  async function handleRemoveShare(userId: string) {
    try {
      const res = await fetch(`/api/documents/${documentId}/share`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      if (res.ok) {
        fetchShares();
      }
    } catch {
      console.error("Failed to remove share");
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Share Document</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleShare} className="mb-4">
          <div className="flex gap-2 mb-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              required
              className="flex-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
            />
            <select
              value={permission}
              onChange={(e) =>
                setPermission(e.target.value as "view" | "edit")
              }
              className="p-2 border border-gray-300 rounded-md"
            >
              <option value="view">View</option>
              <option value="edit">Edit</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading || !email.trim()}
            className="w-full bg-black text-white py-2 rounded-md hover:bg-gray-800 disabled:opacity-50"
          >
            {loading ? "Sharing..." : "Share"}
          </button>
        </form>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-md text-sm">
            {error}
          </div>
        )}

        <div className="border-t pt-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            People with access
          </h3>
          {shares.length === 0 ? (
            <p className="text-sm text-gray-500">No shares yet</p>
          ) : (
            <ul className="space-y-2">
              {shares.map((share) => (
                <li
                  key={share.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div>
                    <span className="font-medium">{share.user.name}</span>
                    <span className="text-gray-500 ml-2">
                      {share.user.email}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        share.permission === "edit"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {share.permission}
                    </span>
                    <button
                      onClick={() => handleRemoveShare(share.user.id)}
                      className="text-red-500 hover:text-red-700 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
