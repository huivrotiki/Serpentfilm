import { useState, useEffect, useRef, useCallback } from 'react';
import { useSettings } from '../../contexts/SettingsContext';
import AdminColorPicker from './AdminColorPicker';
import AdminFontSelector from './AdminFontSelector';

export default function AdminSettings({ toast }) {
  const { settings, saveSettingsToDb, applySettings, DEFAULT_COLORS, DEFAULT_NOISE, orbBlurMaxRef } = useSettings();
  const [form, setForm] = useState({
    artistName: '', subtitle: '', aboutHeading: '', aboutText: '', instagramUrl: '',
  });
  const [colors, setColors] = useState({ bg: '#060606', fg: '#e8e4df', accent: '#c4b5a4', orb: '#e8e4df' });
  const [noise, setNoise] = useState(0.18);
  const [blur, setBlur] = useState(4);
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current && settings.artistName) {
      setForm({
        artistName: settings.artistName || '',
        subtitle: settings.subtitle || '',
        aboutHeading: settings.aboutHeading || '',
        aboutText: settings.aboutText || '',
        instagramUrl: settings.instagramUrl || '',
      });
      setColors(settings.colors || DEFAULT_COLORS);
      setNoise(settings.noise ?? DEFAULT_NOISE);
      initialized.current = true;
    }
  }, [settings, DEFAULT_COLORS, DEFAULT_NOISE]);

  // Live preview: apply colors/noise to DOM + shader whenever they change
  const livePreview = useCallback((c, n) => {
    applySettings({ colors: c, noise: n });
  }, [applySettings]);

  const handleColorsChange = useCallback((newColors) => {
    setColors(newColors);
    livePreview(newColors, noise);
  }, [noise, livePreview]);

  const handleNoiseChange = useCallback((val) => {
    setNoise(val);
    livePreview(colors, val);
  }, [colors, livePreview]);

  const handleSave = async () => {
    const s = { ...form, colors, noise };
    await saveSettingsToDb(s);
  };

  const handleResetBW = async () => {
    setColors({ ...DEFAULT_COLORS });
    setNoise(DEFAULT_NOISE);
    const s = { ...form, colors: DEFAULT_COLORS, noise: DEFAULT_NOISE };
    applySettings(s);
    await saveSettingsToDb(s);
    toast?.('Reset to B&W & saved');
  };

  const handleRandom = () => {
    const hue = Math.random() * 360;
    const hsl = (h, s, l) => {
      l /= 100; s /= 100;
      const a = s * Math.min(l, 1 - l);
      const f = n => {
        const k = (n + h / 30) % 12;
        return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
      };
      return '#' + [f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, '0')).join('');
    };
    const newColors = {
      bg: hsl(hue, 15, 4), fg: hsl((hue + 180) % 360, 20, 90),
      accent: hsl((hue + 30) % 360, 40, 65), orb: hsl(hue, 25, 85),
    };
    setColors(newColors);
    applySettings({ colors: newColors, noise });
    toast?.('Random palette applied — press Save to persist');
  };

  const handleUploadSound = () => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'audio/*';
    inp.addEventListener('change', e => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        localStorage.setItem('ambientSrc', r.result);
        toast?.('Sound uploaded');
      };
      r.readAsDataURL(f);
    });
    inp.click();
  };

  const handleBlurChange = (val) => {
    setBlur(val);
    orbBlurMaxRef.current = parseFloat(val);
  };

  const handleInput = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));

  return (
    <div className="adm-s">
      <div className="adm-s-t">Site Settings</div>
      <div className="af">
        <label htmlFor="sN">Artist Name</label>
        <input id="sN" value={form.artistName} onChange={handleInput('artistName')} />
      </div>
      <div className="af">
        <label htmlFor="sS">Subtitle</label>
        <input id="sS" value={form.subtitle} onChange={handleInput('subtitle')} />
      </div>
      <div className="af">
        <label htmlFor="sAH">About Heading</label>
        <input id="sAH" value={form.aboutHeading} onChange={handleInput('aboutHeading')} />
      </div>
      <div className="af">
        <label htmlFor="sAT">About Text</label>
        <textarea id="sAT" value={form.aboutText} onChange={handleInput('aboutText')} />
      </div>
      <div className="af">
        <label htmlFor="sI">Instagram URL</label>
        <input id="sI" value={form.instagramUrl} onChange={handleInput('instagramUrl')} />
      </div>

      <AdminColorPicker
        colors={colors}
        onColorsChange={handleColorsChange}
        noise={noise}
        onNoiseChange={handleNoiseChange}
        blur={blur}
        onBlurChange={handleBlurChange}
      />
      <AdminFontSelector toast={toast} />

      <div className="adm-save-wrap" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button className="btn btn-s" id="sSv" onClick={handleSave}>Save Settings</button>
        <button className="btn btn-g" id="resetBW" onClick={handleResetBW}>Reset B&W</button>
        <button className="btn btn-g" id="randomColors" onClick={handleRandom}>Random Colors</button>
        <button className="btn btn-g" id="uploadSound" onClick={handleUploadSound}>Upload Sound</button>
      </div>
    </div>
  );
}
