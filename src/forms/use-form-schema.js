import { useEffect, useState } from 'react';
import { loadSchemaForForm, loadStartRecordForForm } from './registry.js';

export function useFormSchema(formId) {
  const [schema, setSchema] = useState(null);
  const [startRecord, setStartRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    if (!formId) {
      setSchema(null);
      setStartRecord(null);
      setLoading(false);
      setError(null);
      return undefined;
    }

    setLoading(true);
    setError(null);

    Promise.all([loadSchemaForForm(formId), loadStartRecordForForm(formId)])
      .then(([loadedSchema, loadedStartRecord]) => {
        if (!cancelled) {
          setSchema(loadedSchema);
          setStartRecord(loadedStartRecord);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err);
          setSchema(null);
          setStartRecord(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [formId]);

  return { schema, startRecord, loading, error };
}
