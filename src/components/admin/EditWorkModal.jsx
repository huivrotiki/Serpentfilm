import { useState, useEffect } from 'react';
import { useWorks } from '../../contexts/WorksContext';

export default function EditWorkModal({ workId, onClose, toast }) {
  const { works, updateWork } = useWorks();
  const [title, setTitle] = useState('');
  const [idx, setIdx] = useState('');
  const [series, setSeries] = useState('');

  useEffect(() => {
    if (workId) {
      const w = works.find(x => x.id === workId);
      if (w) {
        setTitle(w.title);
        setIdx(w.idx);
        setSeries(w.series || '');
      }
    }
  }, [workId, works]);

  const handleSave = async () => {
    if (workId) {
      await updateWork(workId, { title, idx, series });
    }
    onClose();
  };

  if (!workId) return null;

  return (
    <div className={`emb${workId ? ' open' : ''}`} id="emB">
      <div className="ebox">
        <h3>Edit Work</h3>
        <button className="adm-cls" id="eC" title="Close" onClick={onClose}>Close</button>
        <div className="ema">
          <input className="em-i em-idx" id="eI" title="Index" aria-label="Work Index"
            value={idx} onChange={e => setIdx(e.target.value)} />
          <input className="em-i em-ttl" id="eT" title="Title" aria-label="Work Title"
            value={title} onChange={e => setTitle(e.target.value)} />
          <select className="em-i em-sel" id="eSr" title="Series" aria-label="Work Series"
            value={series} onChange={e => setSeries(e.target.value)}>
            <option value="">— no series —</option>
            <option value="lichthaus-2024">LICHTHAUS 2024</option>
            <option value="digital-visions">DIGITAL VISIONS</option>
            <option value="early-works">EARLY WORKS</option>
          </select>
          <button className="btn btn-s" id="eS" title="Save" onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  );
}
