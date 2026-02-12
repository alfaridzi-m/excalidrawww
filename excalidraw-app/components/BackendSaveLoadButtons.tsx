import { Button } from "@excalidraw/excalidraw/components/Button";
import React, { useState } from "react";

export const BackendSaveLoadButtons = ({
  onSave,
  onLoadClick,
}: {
  onSave?: () => Promise<void>;
  onLoadClick?: () => void;
}) => {
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!onSave || saving) {
      return;
    }
    setSaving(true);
    try {
      await onSave();
    } finally {
      setSaving(false);
    }
  };

  if (!onSave && !onLoadClick) {
    return null;
  }

  return (
    <div
      className="excalidraw-ui-top-right"
      style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}
    >
      {onSave && (
        <Button
          type="button"
          onSelect={handleSave}
          disabled={saving}
          title="Save to backend"
          className="backend-save-load-button"
        >
          {saving ? "Saving…" : "Save"}
        </Button>
      )}
      {onLoadClick && (
        <Button
          type="button"
          onSelect={onLoadClick}
          title="Load from backend"
          className="backend-save-load-button"
        >
          Load
        </Button>
      )}
    </div>
  );
};
