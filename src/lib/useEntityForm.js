import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

/**
 * Load / edit / save one service or project.
 *   id === undefined → creating a new item from `empty`
 * Field errors from the server land in `errors` keyed by field name.
 */
export function useEntityForm({ resource, id, empty, fromServer, toPayload, listPath, noun }) {
  const navigate = useNavigate();
  const isNew = !id;
  const [values, setValues] = useState(empty);
  const [loading, setLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const saved = useRef(JSON.stringify(empty));

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    resource
      .get(id)
      .then((doc) => {
        if (cancelled) return;
        const v = fromServer(doc);
        setValues(v);
        saved.current = JSON.stringify(v);
      })
      .catch((err) => !cancelled && setLoadError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const dirty = JSON.stringify(values) !== saved.current;

  // warn before closing the tab with unsaved edits
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [dirty]);

  const set = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const save = async (e) => {
    e?.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const payload = toPayload(values);
      const doc = isNew ? await resource.create(payload) : await resource.update(id, payload);
      const v = fromServer(doc);
      saved.current = JSON.stringify(v);
      setValues(v);
      toast.success(isNew ? `${noun} created` : 'Changes saved');
      if (isNew) navigate(`${listPath}/${doc._id}`, { replace: true });
    } catch (err) {
      setErrors(err.details || {});
      toast.error(err.message);
      // bring the first invalid field into view
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus());
    } finally {
      setSaving(false);
    }
  };

  return { values, set, setValues, loading, loadError, saving, errors, save, dirty, isNew };
}
