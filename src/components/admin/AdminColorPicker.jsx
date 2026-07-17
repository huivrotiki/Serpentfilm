const COLOR_KEYS = [
  { key: 'bg', label: 'Background', id: 'B' },
  { key: 'fg', label: 'Text', id: 'F' },
  { key: 'accent', label: 'Accent', id: 'A' },
  { key: 'orb', label: 'Orb Color', id: 'O' },
];

export default function AdminColorPicker({ colors, onColorsChange, noise, onNoiseChange, blur, onBlurChange }) {
  const handleColorChange = (key) => (e) => {
    onColorsChange({ ...colors, [key]: e.target.value });
  };

  const handleHexInput = (key) => (e) => {
    const val = e.target.value;
    if (/^#[0-9a-f]{6}$/i.test(val)) {
      onColorsChange({ ...colors, [key]: val });
    }
  };

  return (
    <>
      <div className="acr">
        {COLOR_KEYS.map(({ key, label, id }) => (
          <div className="aci" key={key}>
            <label className="adm-lbl" htmlFor={`c${id}`}>{label}</label>
            <div className="acp">
              <input
                type="color"
                id={`c${id}`}
                value={colors[key]}
                onChange={handleColorChange(key)}
              />
              <input
                type="text"
                id={`c${id}t`}
                value={colors[key]}
                onChange={(e) => {
                  const updated = { ...colors, [key]: e.target.value };
                  if (/^#[0-9a-f]{6}$/i.test(e.target.value)) {
                    onColorsChange(updated);
                  }
                }}
                onBlur={handleHexInput(key)}
                aria-label={`${label} Color Hex`}
              />
            </div>
          </div>
        ))}
        <div className="aci">
          <label className="adm-lbl" htmlFor="cN">Noise Lvl</label>
          <div className="acp">
            <input
              type="range" id="cN" min="0" max="0.5" step="0.01"
              value={noise}
              onChange={e => onNoiseChange(parseFloat(e.target.value))}
            />
            <span id="cNt" className="adm-span">{noise}</span>
          </div>
        </div>
        <div className="aci">
          <label className="adm-lbl" htmlFor="cBl">Scroll Blur</label>
          <div className="acp">
            <input
              type="range" id="cBl" min="0" max="20" step="0.5"
              value={blur}
              onChange={e => onBlurChange(e.target.value)}
            />
            <span id="cBlt" className="adm-span">{blur}</span>
          </div>
        </div>
      </div>
    </>
  );
}
