import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { fetchSettings, saveSettings as saveSettingsDb } from '../lib/supabase';

const DEFAULT_COLORS = { bg: '#060606', fg: '#e8e4df', accent: '#c4b5a4', orb: '#e8e4df' };
const DEFAULT_NOISE = 0.18;
const DEFAULT_HEADING_FONT = "'Syne', sans-serif";
const DEFAULT_BODY_FONT = "'Cormorant Garamond', georgia, serif";

const SettingsContext = createContext(null);

export function useSettings() {
  return useContext(SettingsContext);
}

export function SettingsProvider({ children, toast }) {
  const [settings, setSettings] = useState({
    artistName: 'cyberbabyangll',
    subtitle: 'drawings · paintings · visions',
    aboutHeading: 'between the seen<br>and the felt',
    aboutText: 'Dark romanticism rendered through graphite, ink, and oil. Each piece explores the liminal spaces between body and spirit, presence and absence, beauty and decay.',
    instagramUrl: 'https://instagram.com/cyberbabyangll',
    colors: DEFAULT_COLORS,
    noise: DEFAULT_NOISE,
    headingFont: DEFAULT_HEADING_FONT,
    bodyFont: DEFAULT_BODY_FONT,
  });
  const shaderMatRef = useRef(null);
  const orbBlurMaxRef = useRef(4);

  const applyToDOM = useCallback((s) => {
    const { colors } = s;
    if (colors) {
      const { bg, fg, accent } = colors;
      if (bg) {
        document.documentElement.style.setProperty('--bg', bg);
        document.querySelector('html').style.background = bg;
      }
      if (fg) {
        document.documentElement.style.setProperty('--fg', fg);
        document.querySelectorAll('.hero h1, .n-logo').forEach(el => el.style.color = fg);
      }
      if (accent) document.documentElement.style.setProperty('--accent', accent);
    }
    // Apply fonts
    if (s.headingFont) document.documentElement.style.setProperty('--sans', s.headingFont);
    if (s.bodyFont) document.documentElement.style.setProperty('--serif', s.bodyFont);
    // Update shader uniforms
    const mat = shaderMatRef.current;
    if (mat) {
      if (s.noise !== undefined) mat.uniforms.uNoiseVal.value = s.noise;
      if (colors?.bg) mat.uniforms.uBgColor.value.set(colors.bg);
      if (colors?.orb) mat.uniforms.uLightColor.value.set(colors.orb);
    }
  }, []);

  const applySettings = useCallback((s) => {
    setSettings(prev => ({ ...prev, ...s }));
    applyToDOM(s);
  }, [applyToDOM]);

  useEffect(() => {
    fetchSettings()
      .then(s => {
        if (s) {
          s.colors = { ...DEFAULT_COLORS, ...(s.colors || {}) };
          if (s.noise === undefined) s.noise = DEFAULT_NOISE;
          if (!s.headingFont) s.headingFont = DEFAULT_HEADING_FONT;
          if (!s.bodyFont) s.bodyFont = DEFAULT_BODY_FONT;
          setSettings(prev => ({ ...prev, ...s }));
          setTimeout(() => applyToDOM(s), 100);
        }
      })
      .catch(err => {
        console.error('Failed to load settings:', err);
        applyToDOM({ colors: DEFAULT_COLORS, noise: DEFAULT_NOISE, headingFont: DEFAULT_HEADING_FONT, bodyFont: DEFAULT_BODY_FONT });
      });
  }, [applyToDOM]);

  const saveSettingsToDb = useCallback(async (s) => {
    applySettings(s);
    try {
      await saveSettingsDb(s);
      toast?.('Settings saved');
    } catch (err) {
      console.error('Failed to save settings:', err);
      toast?.('Save failed — check console');
    }
  }, [applySettings, toast]);

  return (
    <SettingsContext.Provider value={{
      settings,
      applySettings,
      saveSettingsToDb,
      shaderMatRef,
      orbBlurMaxRef,
      DEFAULT_COLORS,
      DEFAULT_NOISE,
      DEFAULT_HEADING_FONT,
      DEFAULT_BODY_FONT,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}
