import { useWorks } from '../../contexts/WorksContext';
import { compressImage } from '../../utils/compressImage';

export default function AdminWorkGrid({ toast, onEditWork }) {
  const { works, deleteWork, toggleVisibility, addWork } = useWorks();

  const handleAdd = () => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.addEventListener('change', async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      toast?.('Compressing...');
      const compressed = await compressImage(f);
      const num = String(works.length + 1).padStart(3, '0');
      await addWork({ src: compressed, title: `artwork ${num}`, idx: num, series: '' });
    });
    inp.click();
  };

  const handleDelete = async (id) => {
    if (confirm('Delete?')) {
      await deleteWork(id);
    }
  };

  return (
    <div className="awg" id="awG">
      {works.map(w => (
        <div key={w.id} className={`awc${w.visible ? '' : ' hid'}`}>
          <img src={w.src} alt={w.title} />
          <div className="awc-b">
            <div className="awc-t">{w.title}</div>
            <div className="awc-i">{w.idx}</div>
            <div className="awc-btns">
              <button className="btn btn-g we" onClick={() => onEditWork(w.id)}>Edit</button>
              <button className="btn btn-g wt" onClick={() => toggleVisibility(w.id)}>
                {w.visible ? 'Hide' : 'Show'}
              </button>
              <button className="btn btn-d wd" onClick={() => handleDelete(w.id)}>Del</button>
            </div>
          </div>
        </div>
      ))}
      <div className="awa" onClick={handleAdd}>
        <span className="pl">+</span>
        <span>Add Work</span>
      </div>
    </div>
  );
}
