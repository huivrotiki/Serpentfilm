import { useWorks } from '../contexts/WorksContext';

const SERIES = [
  { key: 'all', label: 'ALL' },
  { key: 'lichthaus-2024', label: 'LICHTHAUS 2024' },
  { key: 'digital-visions', label: 'DIGITAL VISIONS' },
  { key: 'early-works', label: 'EARLY WORKS' },
];

export default function SeriesBar() {
  const { activeSeries, setActiveSeries } = useWorks();

  return (
    <div className="series-bar" id="seriesBar">
      <span className="sb-label">SERIES</span>
      <span className="sb-divider">·</span>
      {SERIES.map((s, i) => (
        <>
          <button
            key={s.key}
            className={`sb-item${activeSeries === s.key ? ' active' : ''}`}
            data-series={s.key}
            onClick={() => setActiveSeries(s.key)}
          >
            {s.label}
          </button>
          {i < SERIES.length - 1 && <span className="sb-divider">·</span>}
        </>
      ))}
    </div>
  );
}
