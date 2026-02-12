import { Dialog } from "@excalidraw/excalidraw/components/Dialog";
import { useEffect, useState } from "react";

import { SAVE_TO_BACKEND_API_BASE } from "../app_constants";

export type BackendObject = { id: string; name?: string; createdAt?: string };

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

  return (
    <Dialog
      onCloseRequest={onCloseRequest}
      title="Load from backend"
      size="small"
    >
      <div style={{ minHeight: "12rem" }}>
        {loading && <p style={{ margin: "1rem 0" }}>Loading list…</p>}
        {error && (
          <p style={{ margin: "1rem 0", color: "var(--color-danger)" }}>
            {error}
          </p>
        )}
        {!loading && list.length === 0 && !error && (
          <p style={{ margin: "1rem 0" }}>No saved drawings.</p>
        )}
        {!loading && list.length > 0 && (
          <ul
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
              display: "flex",
              flexDirection: "column",
              gap: "0.25rem",
            }}
          >
            {list.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  disabled={loadingId !== null}
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem",
                    textAlign: "left",
                    cursor: loadingId !== null ? "wait" : "pointer",
                    border: "1px solid var(--color-border)",
                    borderRadius: "var(--border-radius-md)",
                    background: "var(--color-surface-mid)",
                  }}
                >
                  {item.name || item.id}
                  {item.createdAt && (
                    <span
                      style={{
                        marginLeft: "0.5rem",
                        fontSize: "0.75rem",
                        opacity: 0.8,
                      }}
                    >
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  )}
                  {loadingId === item.id && " …"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Dialog>
  );
};
