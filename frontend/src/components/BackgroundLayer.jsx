/**
 * Full-screen atmospheric background layer.
 * Supports .mp4/.webm videos, .gif animations, and still images (with subtle slow motion),
 * plus a dark overlay so cards and text remain crisp and readable.
 */
export default function BackgroundLayer({ wallpaper }) {
  return (
    <div className="bg-stage" aria-hidden="true">
      {wallpaper && wallpaper.url ? (
        wallpaper.kind === "video" ? (
          <video
            key={wallpaper.url}
            className="bg-media"
            src={wallpaper.url}
            autoPlay
            loop
            muted
            playsInline
          />
        ) : (
          <img
            key={wallpaper.url}
            className={`bg-media ${wallpaper.kind === "image" ? "bg-ken-burns" : ""}`}
            src={wallpaper.url}
            alt=""
          />
        )
      ) : (
        <div className="bg-fallback" />
      )}
      <div className="bg-overlay" />
    </div>
  );
}
