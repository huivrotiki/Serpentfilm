"use client";

import { useEffect, useState } from "react";

export default function Loader() {
  const [visible, setVisible] = useState(true);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setDone(true), 2000);
    const removeTimer = setTimeout(() => setVisible(false), 3000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`loader${done ? " out" : ""}`}>
      <span className="l-name">CYBERBABYANGLL</span>
      <div className="l-bar">
        <div className="l-fill" />
      </div>
    </div>
  );
}
