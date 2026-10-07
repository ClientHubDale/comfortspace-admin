import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { uploadsApi } from './api';

/** Cloudinary ids referenced by a form (cover image + gallery). Site /assets images have none. */
const imageIds = (v) => [v?.image?.publicId, ...(v?.gallery || []).map((g) => g.publicId)].filter(Boolean);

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
  // every Cloudinary image that has appeared in this form, and the ones stored on the server
  const seenIds = useRef(new Set());
  const savedIds = useRef(new Set());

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
        savedIds.current = new Set(imageIds(v));
      })
      .catch((err) => !cancelled && setLoadError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const dirty = JSON.stringify(values) !== saved.current;

  useEffect(() => {
    imageIds(values).forEach((pid) => seenIds.current.add(pid));
  }, [values]);

  /* Images are uploaded as soon as they are picked. Any that never make it into a
     saved item (form left, tab closed, or removed again before saving) are deleted
     from Cloudinary so the media library does not collect orphans. */
  useEffect(() => {
    const discardUnsaved = (keepalive) => {
      const orphans = [...seenIds.current].filter((pid) => !savedIds.current.has(pid));
      if (!orphans.length) return;
      seenIds.current = new Set(savedIds.current);
      uploadsApi.discard(orphans, { keepalive }).catch(() => {});
    };
    const onPageHide = () => discardUnsaved(true);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      discardUnsaved(false); // leaving the form inside the admin
    };
  }, []);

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
      // uploads that were removed again before saving are no longer needed
      const kept = new Set(imageIds(v));
      const dropped = [...seenIds.current].filter((pid) => !kept.has(pid) && !savedIds.current.has(pid));
      if (dropped.length) uploadsApi.discard(dropped).catch(() => {});
      savedIds.current = kept;
      seenIds.current = new Set(kept);
      toast.success(isNew ? `${noun} created` : 'Changes saved');
      navigate(listPath);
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
