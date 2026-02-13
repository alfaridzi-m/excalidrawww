import { Dialog } from "@excalidraw/excalidraw/components/Dialog";
import { useEffect, useState } from "react";

import { SAVE_TO_BACKEND_API_BASE } from "../app_constants";

import type { BackendObject } from "./LoadFromBackendDialog";

const SaveIcon = () => (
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
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);

export const SaveToBackendDialog = ({
  onCloseRequest,
  onSaveNew,
  onSaveExisting,
}: {
  onCloseRequest: () => void;
  /** Called when user clicks "Add new" – should POST a new object */
  onSaveNew: (projectName: string) => Promise<void>;
  /** Called when user clicks save on an existing row – should PUT to that id */
  onSaveExisting: (id: string) => Promise<void>;
}) => {
  const [list, setList] = useState<BackendObject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddNew, setShowAddNew] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [savingNew, setSavingNew] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  const trimmed = projectName.trim();
  const busy = !!savingId || savingNew;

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

  const handleSaveNew = async () => {
    if (!trimmed || busy) {
      return;
    }
    setSavingNew(true);
    setError(null);
    try {
      await onSaveNew(trimmed);
      onCloseRequest();
    } catch (err: any) {
      setError(err?.message ?? "Failed to save");
    } finally {
      setSavingNew(false);
    }
  };

  const handleSaveExisting = async (id: string) => {
    if (busy) {
      return;
    }
    setSavingId(id);
    setError(null);
    try {
      await onSaveExisting(id);
      onCloseRequest();
    } catch (err: any) {
      setError(err?.message ?? "Failed to save");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Dialog onCloseRequest={onCloseRequest} title="Save Project" size="small">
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

        {!loading && (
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
              const isSavingThis = savingId === item.id;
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

                  {/* Project name */}
                  <div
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
                    }}
                  >
                    {item.name || item.id}
                  </div>

                  {/* Save button */}
                  <button
                    type="button"
                    onClick={() => handleSaveExisting(item.id)}
                    disabled={busy}
                    title={isSavingThis ? "Saving…" : "Save (overwrite)"}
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
                      opacity: busy && !isSavingThis ? 0.4 : 1,
                      color: "inherit",
                    }}
                  >
                    {isSavingThis ? (
                      <span style={{ fontSize: "0.75rem" }}>…</span>
                    ) : (
                      <SaveIcon />
                    )}
                  </button>
                </div>
              );
            })}

            {/* Add new: button or inline form */}
            {!showAddNew ? (
              <button
                type="button"
                onClick={() => setShowAddNew(true)}
                disabled={busy}
                style={{
                  padding: "0.65rem 0.85rem",
                  border: "2px solid var(--color-border)",
                  borderRadius: "var(--border-radius-lg)",
                  background: "transparent",
                  cursor: busy ? "wait" : "pointer",
                  fontSize: "0.95rem",
                  fontWeight: 500,
                  textAlign: "center",
                  color: "inherit",
                  marginTop: "0.25rem",
                }}
              >
                Add new
              </button>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 2.5rem",
                  gap: "0.6rem",
                  alignItems: "center",
                  marginTop: "0.25rem",
                }}
              >
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSaveNew();
                    }
                    if (e.key === "Escape") {
                      setShowAddNew(false);
                      setProjectName("");
                    }
                  }}
                  placeholder="Project name"
                  autoFocus
                  style={{
                    padding: "0.6rem 0.85rem",
                    border: "2px solid var(--color-border)",
                    borderRadius: "var(--border-radius-lg)",
                    background: "transparent",
                    color: "inherit",
                    fontSize: "0.95rem",
                    outline: "none",
                    minHeight: "2.5rem",
                  }}
                />
                <button
                  type="button"
                  onClick={handleSaveNew}
                  disabled={!trimmed || busy}
                  title="Save new project"
                  style={{
                    width: "2.5rem",
                    height: "2.5rem",
                    borderRadius: "var(--border-radius-md)",
                    border: "2px solid var(--color-border)",
                    background: "transparent",
                    cursor: !trimmed || busy ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    opacity: !trimmed || busy ? 0.4 : 1,
                    color: "inherit",
                  }}
                >
                  {savingNew ? (
                    <span style={{ fontSize: "0.75rem" }}>…</span>
                  ) : (
                    <SaveIcon />
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
};
