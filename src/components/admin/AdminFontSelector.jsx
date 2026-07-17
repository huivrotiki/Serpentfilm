import { useSettings } from '../../contexts/SettingsContext';

const HEADING_FONTS = [
  { label: 'Syne (default)', value: "'Syne', sans-serif" },
  { label: 'Bebas Neue (ultrabold)', value: "'Bebas Neue', sans-serif" },
  { label: 'Space Grotesk', value: "'Space Grotesk', sans-serif" },
  { label: 'Playfair Display', value: "'Playfair Display', georgia, serif" },
];

const BODY_FONTS = [
  { label: 'Cormorant Garamond (default)', value: "'Cormorant Garamond', georgia, serif" },
  { label: 'Playfair Display', value: "'Playfair Display', georgia, serif" },
  { label: 'Space Grotesk', value: "'Space Grotesk', sans-serif" },
  { label: 'Syne', value: "'Syne', sans-serif" },
];

export default function AdminFontSelector({ toast }) {
  const { settings, saveSettingsToDb } = useSettings();

  const handleHeadingFont = async (e) => {
    await saveSettingsToDb({ headingFont: e.target.value });
  };

  const handleBodyFont = async (e) => {
    await saveSettingsToDb({ bodyFont: e.target.value });
  };

  return (
    <div className="acr" style={{ marginTop: '20px' }}>
      <div className="aci">
        <label className="adm-lbl" htmlFor="headingFontSelect">Heading Font</label>
        <select
          className="em-sel"
          id="headingFontSelect"
          style={{ marginTop: '5px', width: '100%' }}
          value={settings.headingFont || "'Syne', sans-serif"}
          onChange={handleHeadingFont}
        >
          {HEADING_FONTS.map(f => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>
      </div>
      <div className="aci">
        <label className="adm-lbl" htmlFor="fontSelect">Body Font</label>
        <select
          className="em-sel"
          id="fontSelect"
          style={{ marginTop: '5px', width: '100%' }}
          value={settings.bodyFont || "'Cormorant Garamond', georgia, serif"}
          onChange={handleBodyFont}
        >
          {BODY_FONTS.map(f => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
