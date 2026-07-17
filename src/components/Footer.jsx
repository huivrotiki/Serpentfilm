import { useRef, useCallback } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { useAdmin } from '../contexts/AdminContext';

export default function Footer() {
  const { settings } = useSettings();
  const { tryOpenAdmin } = useAdmin();
  const clickCount = useRef(0);
  const clickTimer = useRef(null);

  const handleTripleClick = useCallback(() => {
    clickCount.current++;
    if (clickCount.current >= 3) {
      clickCount.current = 0;
      clearTimeout(clickTimer.current);
      tryOpenAdmin();
      return;
    }
    clearTimeout(clickTimer.current);
    clickTimer.current = setTimeout(() => { clickCount.current = 0; }, 700);
  }, [tryOpenAdmin]);

  return (
    <footer>
      <span id="ftC" onClick={handleTripleClick}>
        © {settings.artistName} {new Date().getFullYear()}
      </span>
    </footer>
  );
}
