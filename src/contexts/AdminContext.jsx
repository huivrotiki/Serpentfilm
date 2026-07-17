import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const ADM_PASS = import.meta.env.VITE_ADMIN_PASS || 'cryngelove';
const AdminContext = createContext(null);

export function useAdmin() {
  return useContext(AdminContext);
}

export function AdminProvider({ children, toast }) {
  const [admAuthed, setAdmAuthed] = useState(false);
  const [admOpen, setAdmOpen] = useState(false);

  const tryOpenAdmin = useCallback(() => {
    if (admAuthed) {
      setAdmOpen(true);
      return;
    }
    try {
      const pw = prompt('Password:');
      if (pw === ADM_PASS) {
        setAdmAuthed(true);
        setAdmOpen(true);
      } else if (pw !== null) {
        toast?.('Wrong password');
      }
    } catch {
      // prompt() may fail in some environments
    }
  }, [admAuthed, toast]);

  const closeAdmin = useCallback(() => {
    setAdmOpen(false);
  }, []);

  // Hash-based entry
  useEffect(() => {
    function checkHash() {
      if (location.hash === '#secret-admin') {
        tryOpenAdmin();
        history.replaceState(null, '', location.pathname);
      }
    }
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [tryOpenAdmin]);

  return (
    <AdminContext.Provider value={{ admAuthed, admOpen, tryOpenAdmin, closeAdmin }}>
      {children}
    </AdminContext.Provider>
  );
}
