import { Footer } from "@excalidraw/excalidraw/index";
import React, { useState } from "react";

import { isExcalidrawPlusSignedUser } from "../app_constants";

import { DebugFooter, isVisualDebuggerEnabled } from "./DebugCanvas";
import { EncryptedIcon } from "./EncryptedIcon";

export const AppFooter = React.memo(
  ({
    onChange,
    onSave,
    onLoadClick,
  }: {
    onChange: () => void;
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

    return (
      <Footer>
        <div
          style={{
            display: "flex",
            gap: ".5rem",
            alignItems: "center",
          }}
        >
          {onSave && (
            <button
              type="button"
              className="custom-footer-button"
              onClick={handleSave}
              disabled={saving}
              title="Save to backend"
              style={{
                padding: "0.25rem 0.5rem",
                fontSize: "0.875rem",
                cursor: saving ? "wait" : "pointer",
              }}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          )}
          {onLoadClick && (
            <button
              type="button"
              className="custom-footer-button"
              onClick={onLoadClick}
              title="Load from backend"
              style={{
                padding: "0.25rem 0.5rem",
                fontSize: "0.875rem",
                cursor: "pointer",
              }}
            >
              Load
            </button>
          )}
          {isVisualDebuggerEnabled() && <DebugFooter onChange={onChange} />}
          {!isExcalidrawPlusSignedUser && <EncryptedIcon />}
        </div>
      </Footer>
    );
  },
);
