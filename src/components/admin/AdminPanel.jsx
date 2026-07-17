import { useAdmin } from '../../contexts/AdminContext';
import AdminSettings from './AdminSettings';
import AdminWorkGrid from './AdminWorkGrid';

export default function AdminPanel({ toast, onEditWork }) {
  const { admOpen, closeAdmin } = useAdmin();

  return (
    <div className={`adm${admOpen ? ' open' : ''}`} id="adm">
      <div className="adm-in">
        <div className="adm-top">
          <h2>Admin Panel</h2>
          <button className="adm-cls" id="admX" onClick={closeAdmin}>Close</button>
        </div>
        <AdminSettings toast={toast} />
        <div className="adm-s">
          <div className="adm-s-t">Manage Works</div>
          <AdminWorkGrid toast={toast} onEditWork={onEditWork} />
        </div>
      </div>
    </div>
  );
}
