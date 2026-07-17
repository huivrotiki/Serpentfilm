import { useState, useEffect, useRef } from 'react';

const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';

export default function SoundToggle() {
  const [muted, setMuted] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.15;
    const customSrc = localStorage.getItem('ambientSrc');
    audio.src = customSrc || SILENT_WAV;
    audioRef.current = audio;

    function startAudio() {
      if (audio.paused && !muted) {
        audio.play().catch(() => {});
      }
      document.removeEventListener('click', startAudio);
    }
    document.addEventListener('click', startAudio);

    return () => {
      document.removeEventListener('click', startAudio);
      audio.pause();
      audio.src = '';
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (e) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (muted) {
      audio.play().catch(() => {});
      setMuted(false);
    } else {
      audio.pause();
      setMuted(true);
    }
  };

  return (
    <button className="sound-toggle" id="soundToggle" title="Toggle sound" onClick={toggle}>
      ♪ {muted ? 'OFF' : 'ON'}
    </button>
  );
}
