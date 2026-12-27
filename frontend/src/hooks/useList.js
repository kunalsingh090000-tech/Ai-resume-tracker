import { useCallback, useEffect, useState } from 'react';
import api, { errorMessage } from '../services/api';

// Loads an API collection, with a reload() for after a change.
export default function useList(path) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try {
      const res = await api.get(path);
      setItems(res.data);
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => { reload(); }, [reload]);

  return { items, error, loading, reload };
}
