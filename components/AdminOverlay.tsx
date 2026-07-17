"use client";

import { useEffect, useState, useCallback } from "react";
import type { Work, Settings } from "@/lib/types";
import { AdminPanel } from "./AdminPanel";

interface UseAdminOverlayReturn {
  open: boolean;
  handleOpen: () => void;
  overlay: React.ReactNode;
}

export function useAdminOverlay(
  works: Work[],
  settings: Settings
): UseAdminOverlayReturn {
  const [open, setOpen] = useState(false);

  const handleOpen = useCallback(() => setOpen(true), []);

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Escape to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open]);

  const overlay = (
    <div className={`adm-overlay${open ? " open" : ""}`}>
      <button className="adm-close" onClick={() => setOpen(false)}>
        ✕ CLOSE
      </button>
      {open && (
        <AdminPanel initialWorks={works} initialSettings={settings} />
      )}
    </div>
  );

  return { open, handleOpen, overlay };
}
