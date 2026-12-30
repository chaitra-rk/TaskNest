import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api } from "./api";
import BackgroundLayer from "./components/BackgroundLayer";
import WallpaperPicker from "./components/WallpaperPicker";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import {
  deleteCustomWallpaper,
  getCustomWallpapers,
  saveCustomWallpaper,
} from "./utils/wallpaperDb";

const STORAGE_KEY = "tasknest_wallpaper_id";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [builtInWallpapers, setBuiltInWallpapers] = useState([]);
  const [customWallpapers, setCustomWallpapers] = useState([]);
  const [pomoGifs, setPomoGifs] = useState([]);
  const [selectedWallpaperId, setSelectedWallpaperId] = useState(
    () => localStorage.getItem(STORAGE_KEY) || ""
  );
  const [pickerOpen, setPickerOpen] = useState(false);

  // Check Flask session cookie
  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const data = await api.getMe();
        if (active) setUser(data.user);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setCheckingAuth(false);
      }
    }
    checkSession();
    return () => {
      active = false;
    };
  }, []);

  // Load media manifest (gracefully handles missing/empty public/media/) + IndexedDB custom wallpapers
  useEffect(() => {
    let active = true;
    const objectUrls = [];

    async function loadMedia() {
      try {
        const res = await fetch("/media/manifest.json");
        if (res.ok) {
          const data = await res.json();
          if (active) {
            setBuiltInWallpapers(data.bgd || []);
            setPomoGifs(data.pomo || []);
            setSelectedWallpaperId((prev) => {
              if (prev) return prev;
              const def = (data.bgd || []).find((w) => w.isDefault) || (data.bgd || [])[0];
              return def ? def.id : "none";
            });
          }
        }
      } catch {
        // Folder empty or no manifest — fall back cleanly
      }

      try {
        const saved = await getCustomWallpapers();
        const mapped = saved.map((entry) => {
          const url = URL.createObjectURL(entry.blob);
          objectUrls.push(url);
          return { ...entry, url, isCustom: true };
        });
        if (active) setCustomWallpapers(mapped);
      } catch {
        // IndexedDB unavailable
      }
    }

    loadMedia();
    return () => {
      active = false;
      objectUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  function handleSelectWallpaper(id) {
    setSelectedWallpaperId(id);
    localStorage.setItem(STORAGE_KEY, id);
  }

  async function handleUploadWallpaper(file) {
    const entry = await saveCustomWallpaper(file);
    const url = URL.createObjectURL(entry.blob);
    const item = { ...entry, url, isCustom: true };
    setCustomWallpapers((prev) => [...prev, item]);
    handleSelectWallpaper(item.id);
  }

  async function handleDeleteCustomWallpaper(id) {
    await deleteCustomWallpaper(id);
    setCustomWallpapers((prev) => {
      const target = prev.find((w) => w.id === id);
      if (target?.url) URL.revokeObjectURL(target.url);
      return prev.filter((w) => w.id !== id);
    });
    if (selectedWallpaperId === id) {
      const def = builtInWallpapers.find((w) => w.isDefault) || builtInWallpapers[0];
      handleSelectWallpaper(def ? def.id : "none");
    }
  }

  async function handleLogout() {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  }

  const allWallpapers = [...builtInWallpapers, ...customWallpapers];
  const activeWallpaper =
    selectedWallpaperId === "none"
      ? null
      : allWallpapers.find((w) => w.id === selectedWallpaperId) ||
        builtInWallpapers.find((w) => w.isDefault) ||
        builtInWallpapers[0] ||
        null;

  return (
    <>
      <BackgroundLayer wallpaper={activeWallpaper} />

      {checkingAuth ? (
        <main className="auth-shell">
          <div className="glass-card">
            <p className="muted" style={{ margin: 0 }}>Loading TaskNest...</p>
          </div>
        </main>
      ) : (
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                <Dashboard
                  user={user}
                  setUser={setUser}
                  onLogout={handleLogout}
                  pomoGifs={pomoGifs}
                  onOpenPicker={() => setPickerOpen(true)}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <Login onAuthSuccess={setUser} />}
          />
          <Route
            path="/signup"
            element={user ? <Navigate to="/" replace /> : <Signup onAuthSuccess={setUser} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}

      {pickerOpen && (
        <WallpaperPicker
          wallpapers={allWallpapers}
          selectedId={activeWallpaper ? activeWallpaper.id : "none"}
          onSelect={handleSelectWallpaper}
          onUpload={handleUploadWallpaper}
          onDeleteCustom={handleDeleteCustomWallpaper}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </>
  );
}
