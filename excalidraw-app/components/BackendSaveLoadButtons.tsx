import { Button } from "@excalidraw/excalidraw/components/Button";
import React, { useState } from "react";

export const BackendSaveLoadButtons = ({
  onSave,
  onSaveClick,
  onLoadClick,
}: {
  onSave?: () => Promise<void>;
  /** When set, Save button opens the save dialog instead of saving directly */
  onSaveClick?: () => void;
  onLoadClick?: () => void;
}) => {
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (onSaveClick) {
      onSaveClick();
      return;
    }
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

  if (!onSave && !onSaveClick && !onLoadClick) {
    return null;
  }

  return (
    <div
      className="excalidraw-ui-top-right"
      style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}
    >
      {(onSave || onSaveClick) && (
        <Button
          type="button"
          onSelect={handleSave}
          disabled={saving && !onSaveClick}
          title="Save to backend"
          className="backend-save-load-button"
        >
          {saving && !onSaveClick ? "Saving…" : "Save"}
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
