import React, { useState } from "react";

const SaveIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);

const FolderIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
  </svg>
);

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
      style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}
    >
      {(onSave || onSaveClick) && (
        <button
          type="button"
          onClick={handleSave}
          disabled={saving && !onSaveClick}
          title="Save project"
          className="backend-action-btn"
        >
          <SaveIcon />
          <span>{saving && !onSaveClick ? "Saving…" : "Save"}</span>
        </button>
      )}
      {onLoadClick && (
        <button
          type="button"
          onClick={onLoadClick}
          title="Load project"
          className="backend-action-btn"
        >
          <FolderIcon />
          <span>Load</span>
        </button>
      )}
    </div>
  );
};
