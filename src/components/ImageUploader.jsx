import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import { uploadsApi } from '../lib/api';
import { assetUrl } from '../lib/assetUrl';

const MAX_MB = 5;
const tooBig = (files) => [...files].find((f) => f.size > MAX_MB * 1024 * 1024);

/**
 * One image ({ url, publicId }). The file goes to Cloudinary straight away;
 * the form only stores the returned reference. Removing it here just clears the
 * reference — the backend deletes the Cloudinary file when the form is saved.
 */
export function ImageUploader({ value, onChange, label = 'Upload image' }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const pick = async (files) => {
    if (!files?.length) return;
    if (tooBig(files)) return toast.error(`Images must be under ${MAX_MB} MB`);
    setBusy(true);
    try {
      const [img] = await uploadsApi.upload([files[0]]);
      onChange(img);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      {value?.url ? (
        <div className="group relative overflow-hidden rounded-2xl border border-line bg-slate-100">
          <img src={assetUrl(value.url)} alt="" className="aspect-[16/10] w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-gradient-to-t from-ink/70 to-transparent p-3">
            <button type="button" className="btn bg-white/90 py-1.5 text-ink hover:bg-white" onClick={() => inputRef.current?.click()} disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Replace
            </button>
            <button type="button" className="btn bg-red-600 py-1.5 text-white hover:bg-red-700" onClick={() => onChange({ url: '', publicId: null })} disabled={busy}>
              <Trash2 className="size-4" /> Remove
            </button>
          </div>
        </div>
      ) : (
        <DropZone busy={busy} label={label} onFiles={pick} onClick={() => inputRef.current?.click()} />
      )}
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files)} />
    </div>
  );
}

/** Several images ([{ url, publicId }]) that can be reordered and removed. */
export function GalleryUploader({ value = [], onChange, max = 20 }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const pick = async (files) => {
    if (!files?.length) return;
    if (tooBig(files)) return toast.error(`Images must be under ${MAX_MB} MB`);
    const room = max - value.length;
    if (room <= 0) return toast.error(`A gallery holds up to ${max} images`);
    setBusy(true);
    try {
      const uploaded = await uploadsApi.upload([...files].slice(0, Math.min(room, 10)));
      onChange([...value, ...uploaded]);
      toast.success(`${uploaded.length} image${uploaded.length > 1 ? 's' : ''} uploaded`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const move = (i, dir) => {
    const next = [...value];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((img, i) => (
          <div key={`${img.url}-${i}`} className="group relative overflow-hidden rounded-xl border border-line bg-slate-100">
            <img src={assetUrl(img.url)} alt="" className="aspect-[4/3] w-full object-cover" />
            <span className="absolute top-2 left-2 rounded-full bg-ink/70 px-2 py-0.5 text-[11px] font-bold text-white">{i + 1}</span>
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/70 to-transparent p-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              <div className="flex gap-1">
                <button type="button" className="icon-btn size-8 bg-white/90 text-ink" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move left">
                  ‹
                </button>
                <button type="button" className="icon-btn size-8 bg-white/90 text-ink" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Move right">
                  ›
                </button>
              </div>
              <button type="button" className="icon-btn size-8 bg-red-600 text-white hover:bg-red-700 hover:text-white" onClick={() => onChange(value.filter((_, idx) => idx !== i))} aria-label="Remove image">
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
        {value.length < max && <DropZone compact busy={busy} label="Add images" onFiles={pick} onClick={() => inputRef.current?.click()} />}
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={(e) => pick(e.target.files)} />
    </div>
  );
}

function DropZone({ busy, label, onFiles, onClick, compact }) {
  const [over, setOver] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles(e.dataTransfer.files);
      }}
      className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed text-sm font-semibold transition ${
        compact ? 'aspect-[4/3]' : 'aspect-[16/10]'
      } ${over ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-300 bg-slate-50 text-ink-soft hover:border-brand-600/50 hover:text-ink'}`}
    >
      {busy ? <Loader2 className="size-6 animate-spin text-brand-600" /> : <ImagePlus className="size-6" />}
      {busy ? 'Uploading…' : label}
      {!busy && !compact && <span className="text-xs font-normal">Drag & drop or click · JPG, PNG, WebP · max {MAX_MB} MB</span>}
    </button>
  );
}
