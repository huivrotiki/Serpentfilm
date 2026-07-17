import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchWorks, insertWork, updateWork as updateWorkDb, deleteWork as deleteWorkDb } from '../lib/supabase';

const WorksContext = createContext(null);

export function useWorks() {
  return useContext(WorksContext);
}

export function WorksProvider({ children, toast }) {
  const [works, setWorks] = useState([]);
  const [activeSeries, setActiveSeries] = useState('all');

  useEffect(() => {
    fetchWorks()
      .then(data => setWorks(data))
      .catch(err => console.error('Failed to load works:', err));
  }, []);

  const filteredWorks = works.filter(
    w => w.visible && (activeSeries === 'all' || w.series === activeSeries)
  );

  const addWork = useCallback(async (newWork) => {
    const saved = await insertWork(newWork);
    setWorks(prev => [...prev, saved]);
    toast?.('Added');
  }, [toast]);

  const updateWork = useCallback(async (id, fields) => {
    await updateWorkDb(id, fields);
    setWorks(prev => prev.map(w => w.id === id ? { ...w, ...fields } : w));
    toast?.('Updated');
  }, [toast]);

  const deleteWork = useCallback(async (id) => {
    await deleteWorkDb(id);
    setWorks(prev => prev.filter(w => w.id !== id));
    toast?.('Deleted');
  }, [toast]);

  const toggleVisibility = useCallback(async (id) => {
    const work = works.find(w => w.id === id);
    if (!work) return;
    const nextVisible = !work.visible;
    // Optimistic update
    setWorks(prev => prev.map(w => w.id === id ? { ...w, visible: nextVisible } : w));
    toast?.(nextVisible ? 'Shown' : 'Hidden');
    // Persist to Supabase
    try {
      await updateWorkDb(id, { visible: nextVisible });
    } catch (err) {
      // Rollback on error
      setWorks(prev => prev.map(w => w.id === id ? { ...w, visible: !nextVisible } : w));
      console.error('Failed to toggle visibility:', err);
      toast?.('Error: could not save visibility');
    }
  }, [works, toast]);

  return (
    <WorksContext.Provider value={{
      works,
      filteredWorks,
      activeSeries,
      setActiveSeries,
      addWork,
      updateWork,
      deleteWork,
      toggleVisibility,
    }}>
      {children}
    </WorksContext.Provider>
  );
}
