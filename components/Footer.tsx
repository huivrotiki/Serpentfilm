"use client";

import { useState, useRef, useCallback } from "react";
import { ADM_PASS } from "@/lib/constants";

interface FooterProps {
  artistName?: string;
  onAdminOpen: () => void;
}

export function Footer({ artistName, onAdminOpen }: FooterProps) {
  const [showInput, setShowInput] = useState(false);
  const [shake, setShake] = useState(false);
  const clickCountRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = useCallback(() => {
    clickCountRef.current++;
    if (timerRef.current) clearTimeout(timerRef.current);

    if (clickCountRef.current >= 3) {
      clickCountRef.current = 0;
      setShowInput(true);
      // Auto-focus after render
      setTimeout(() => inputRef.current?.focus(), 50);
    }

    timerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 400);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        const val = (e.target as HTMLInputElement).value.trim().toLowerCase();
        if (val === ADM_PASS) {
          setShowInput(false);
          onAdminOpen();
        } else {
          setShake(true);
          (e.target as HTMLInputElement).value = "";
          setTimeout(() => setShake(false), 500);
        }
      } else if (e.key === "Escape") {
        setShowInput(false);
      }
    },
    [onAdminOpen]
  );

  return (
    <footer className="footer">
      <span className="footer-copy" onClick={handleClick}>
        &copy; {artistName || "Cyberbabyangll"} {new Date().getFullYear()}
      </span>
      <div className={`footer-input-wrap${showInput ? " show" : ""}`}>
        <input
          ref={inputRef}
          type="password"
          className={`footer-input${shake ? " shake" : ""}`}
          placeholder="···"
          onKeyDown={handleKeyDown}
          onBlur={() => setShowInput(false)}
          autoComplete="off"
        />
      </div>
    </footer>
  );
}
