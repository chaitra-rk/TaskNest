import { useRef, useState } from "react";

/**
 * Compact popover/modal for switching between built-in bgd wallpapers,
 * minimal charcoal mode, or uploading custom wallpapers saved in IndexedDB.
 */
export default function WallpaperPicker({
  wallpapers,
  selectedId,
  onSelect,
  onUpload,
  onDeleteCustom,
  onClose,
}) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      await onUpload(file);
    } catch (err) {
      setError(err.message || "Could not save wallpaper.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="picker-backdrop" role="dialog" aria-modal="true" aria-label="Wallpaper picker">
      <div className="glass-card picker-panel fade-in">
        <div className="card-header">
          <div>
            <span className="eyebrow">Atmosphere</span>
            <h2>Background</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Done
          </button>
        </div>

        {error && <p className="error-banner" role="alert">{error}</p>}

        <div className="picker-list">
          <button
            type="button"
            className={`picker-item ${selectedId === "none" ? "picker-item-active" : ""}`}
            onClick={() => onSelect("none")}
          >
            <span className="picker-name">Minimal Charcoal</span>
            <span className="picker-tag">None</span>
          </button>

          {wallpapers.map((item) => (
            <div
              key={item.id}
              className={`picker-item-row ${selectedId === item.id ? "picker-item-active" : ""}`}
            >
              <button
                type="button"
                className="picker-item-btn"
                onClick={() => onSelect(item.id)}
              >
                <span className="picker-name">{item.name}</span>
                <span className="picker-tag">
                  {item.kind === "video" ? "Video" : item.kind === "gif" ? "GIF" : "Still + motion"}
                </span>
              </button>
              {item.isCustom && (
                <button
                  type="button"
                  className="btn btn-ghost btn-xs"
                  onClick={() => onDeleteCustom(item.id)}
                  aria-label={`Remove ${item.name}`}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="picker-footer">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/mp4,video/webm"
            onChange={handleFileChange}
            hidden
          />
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? "Saving..." : "+ Upload wallpaper"}
          </button>
          <span className="muted-xs">Saved locally in your browser (IndexedDB)</span>
        </div>
      </div>
    </div>
  );
}
