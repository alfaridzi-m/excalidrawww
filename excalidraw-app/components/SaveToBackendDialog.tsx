import { Dialog } from "@excalidraw/excalidraw/components/Dialog";
import { Button } from "@excalidraw/excalidraw/components/Button";
import { useState } from "react";

export const SaveToBackendDialog = ({
  onCloseRequest,
  onSave,
}: {
  onCloseRequest: () => void;
  onSave: (projectName: string) => Promise<void>;
}) => {
  const [projectName, setProjectName] = useState("");
  const [saving, setSaving] = useState(false);
  const trimmed = projectName.trim();

  const handleSave = async () => {
    if (!trimmed || saving) {
      return;
    }
    setSaving(true);
    try {
      await onSave(trimmed);
      onCloseRequest();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      onCloseRequest={onCloseRequest}
      title="Save to backend"
      size="small"
    >
      <div style={{ minHeight: "8rem" }}>
        <label
          htmlFor="save-backend-project-name"
          style={{
            display: "block",
            marginBottom: "0.5rem",
            fontWeight: 500,
          }}
        >
          Project name
        </label>
        <input
          id="save-backend-project-name"
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSave();
            }
          }}
          placeholder="Enter project name"
          autoFocus
          style={{
            width: "100%",
            padding: "0.5rem 0.75rem",
            marginBottom: "1rem",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--border-radius-md)",
            background: "var(--color-surface-mid)",
            color: "var(--color-text-primary)",
            fontSize: "1rem",
          }}
        />
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            justifyContent: "flex-end",
          }}
        >
          <Button
            type="button"
            onSelect={onCloseRequest}
            className="backend-save-load-button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onSelect={handleSave}
            disabled={!trimmed || saving}
            className="backend-save-load-button"
          >
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
