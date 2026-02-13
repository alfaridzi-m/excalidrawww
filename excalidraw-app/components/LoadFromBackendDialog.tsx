import { Dialog } from "@excalidraw/excalidraw/components/Dialog";
import { useEffect, useState } from "react";

import { SAVE_TO_BACKEND_API_BASE } from "../app_constants";

export type BackendObject = { id: string; name?: string; createdAt?: string };

const TrashIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

export const LoadFromBackendDialog = ({
  onCloseRequest,
  onLoad,
}: {
  onCloseRequest: () => void;
  onLoad: (data: { elements: any[]; appState: any }) => void;
}) => {
  const [list, setList] = useState<BackendObject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const busy = loadingId !== null || deletingId !== null;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(`${SAVE_TO_BACKEND_API_BASE}/objects`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(res.statusText || "Failed to fetch list");
        }
        return res.json();
      })
      .then((data) => {
        if (cancelled) {
          return;
        }
        const items = Array.isArray(data)
          ? data
          : data?.items ?? data?.data ?? [];
        setList(
          items.map((item: any) => ({
            id: item.id,
            name: item.name ?? item.title,
            createdAt: item.createdAt ?? item.updatedAt,
          })),
        );
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message ?? "Failed to load list");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSelect = async (id: string) => {
    setLoadingId(id);
    setError(null);
    try {
      const res = await fetch(`${SAVE_TO_BACKEND_API_BASE}/objects/${id}`);
      if (!res.ok) {
        throw new Error(await res.text().catch(() => res.statusText));
      }
      const raw = await res.json();
      const scene = raw?.elements != null ? raw : raw?.data ?? raw;
      if (!scene?.elements || !scene?.appState) {
        throw new Error("Invalid drawing data");
      }
      onLoad({
        elements: scene.elements,
        appState: scene.appState,
      });
      onCloseRequest();
    } catch (err: any) {
      setError(err?.message ?? "Failed to load");
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId) {
      return;
    }
    if (
      !window.confirm(
        "Are you sure you want to permanently delete this saved drawing?",
      )
    ) {
      return;
    }

    setDeletingId(id);
    setError(null);
    try {
      const res = await fetch(`${SAVE_TO_BACKEND_API_BASE}/objects/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error(await res.text().catch(() => res.statusText));
      }
      setList((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      setError(err?.message ?? "Failed to delete");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Dialog onCloseRequest={onCloseRequest} title="Load Project" size="small">
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
          padding: "0.25rem 0",
        }}
      >
        {error && (
          <p
            style={{
              margin: 0,
              padding: "0.5rem 0.75rem",
              color: "var(--color-danger)",
              fontSize: "0.85rem",
              background: "rgba(255,0,0,0.06)",
              borderRadius: "var(--border-radius-md)",
            }}
          >
            {error}
          </p>
        )}

        {loading && (
          <p style={{ margin: "2rem 0", textAlign: "center", opacity: 0.7 }}>
            Loading…
          </p>
        )}

        {!loading && list.length === 0 && !error && (
          <p style={{ margin: "2rem 0", textAlign: "center", opacity: 0.7 }}>
            No saved drawings.
          </p>
        )}

        {!loading && list.length > 0 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.6rem",
              maxHeight: "18rem",
              overflowY: "auto",
            }}
          >
            {list.map((item, index) => {
              const isLoadingThis = loadingId === item.id;
              const isDeletingThis = deletingId === item.id;
              return (
                <div
                  key={item.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2.5rem 1fr 2.5rem",
                    gap: "0.6rem",
                    alignItems: "center",
                    border: "2px solid var(--color-border)",
                    borderRadius: "var(--border-radius-lg)",
                    padding: "0.5rem",
                  }}
                >
                  {/* Number badge */}
                  <div
                    style={{
                      width: "2.5rem",
                      height: "2.5rem",
                      borderRadius: "var(--border-radius-md)",
                      border: "2px solid var(--color-border)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1rem",
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {index + 1}
                  </div>

                  {/* Project name – clickable to load */}
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    disabled={busy}
                    title={isLoadingThis ? "Loading…" : "Click to load"}
                    style={{
                      padding: "0.6rem 0.85rem",
                      border: "2px solid var(--color-border)",
                      borderRadius: "var(--border-radius-lg)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      fontSize: "0.95rem",
                      fontWeight: 500,
                      minHeight: "2.5rem",
                      display: "flex",
                      alignItems: "center",
                      background: "transparent",
                      color: "inherit",
                      cursor: busy ? "wait" : "pointer",
                      textAlign: "left",
                      opacity: busy && !isLoadingThis ? 0.4 : 1,
                    }}
                  >
                    {item.name || item.id}
                    {isLoadingThis && " …"}
                  </button>

                  {/* Delete button */}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    disabled={busy}
                    title={isDeletingThis ? "Deleting…" : "Delete project"}
                    style={{
                      width: "2.5rem",
                      height: "2.5rem",
                      borderRadius: "var(--border-radius-md)",
                      border: "2px solid var(--color-border)",
                      background: "transparent",
                      cursor: busy ? "wait" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      opacity: busy && !isDeletingThis ? 0.4 : 1,
                      color: isDeletingThis ? "var(--color-danger)" : "inherit",
                    }}
                  >
                    {isDeletingThis ? (
                      <span style={{ fontSize: "0.75rem" }}>…</span>
                    ) : (
                      <TrashIcon />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Dialog>
  );
};
