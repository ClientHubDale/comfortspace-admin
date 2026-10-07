import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, Briefcase, Building2, Check, Copy, IndianRupee, Mail, MapPin, Phone, PhoneCall, Trash2 } from 'lucide-react';
import { leadsApi } from '../lib/api';
import { notifyLeadsChanged } from '../lib/useLeadSummary';
import { LEAD_STATUSES, LEAD_TONES, fullDate, timeAgo } from '../lib/constants';
import ConfirmDialog from '../components/ConfirmDialog';
import Spinner from '../components/Spinner';
import { ErrorBox } from './Dashboard';

export default function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    leadsApi
      .get(id)
      .then((l) => {
        if (cancelled) return;
        setLead(l);
        setNotes(l.notes || '');
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const save = async (changes, message) => {
    setSaving(true);
    try {
      const updated = await leadsApi.update(id, changes);
      setLead(updated);
      setNotes(updated.notes || '');
      notifyLeadsChanged();
      toast.success(message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await leadsApi.remove(id);
      notifyLeadsChanged();
      toast.success('Enquiry deleted');
      navigate('/enquiries', { replace: true });
    } catch (err) {
      toast.error(err.message);
      setDeleting(false);
    }
  };

  if (error) return <ErrorBox message={error} />;
  if (!lead) return <Spinner />;

  const notesDirty = notes.trim() !== (lead.notes || '');

  return (
    <>
      <Link to="/enquiries" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" /> All enquiries
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{lead.name}</h1>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${LEAD_TONES[lead.status]}`}>{lead.status}</span>
          </div>
          <p className="mt-1 text-sm text-ink-soft">
            Received {timeAgo(lead.createdAt)} · {fullDate(lead.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`tel:${lead.phone.replace(/\s/g, '')}`} className="btn-primary">
            <Phone className="size-4" /> Call
          </a>
          <a href={`mailto:${lead.email}?subject=${encodeURIComponent('Your project inquiry — Comfort Space')}`} className="btn-ghost">
            <Mail className="size-4" /> Email
          </a>
        </div>
      </div>

      {lead.status === 'New' && (
        <div className="card mb-5 flex flex-wrap items-center justify-between gap-3 border-brand-600/30 bg-brand-50 p-4">
          <p className="text-sm font-semibold text-brand-700">This enquiry hasn't been answered yet.</p>
          <button className="btn-primary py-1.5" disabled={saving} onClick={() => save({ status: 'Contacted' }, 'Marked as contacted')}>
            <PhoneCall className="size-4" /> Mark as contacted
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <h2 className="mb-4 font-bold">Contact</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Item icon={Phone} label="Phone" value={lead.phone} href={`tel:${lead.phone.replace(/\s/g, '')}`} copy />
              <Item icon={Mail} label="Email" value={lead.email} href={`mailto:${lead.email}`} copy />
              <Item icon={Building2} label="Company" value={lead.company || '—'} />
              <Item icon={MapPin} label="Site location" value={lead.location || '—'} />
            </dl>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="mb-4 font-bold">Project</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Item icon={Briefcase} label="Service" value={lead.service || '—'} />
              <Item icon={IndianRupee} label="Estimated budget" value={lead.budget || '—'} />
            </dl>
            <div className="mt-5">
              <p className="mb-1.5 text-xs font-bold tracking-wider text-ink-soft uppercase">Scope & timeline</p>
              <p className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed whitespace-pre-wrap text-ink">
                {lead.message || <span className="text-ink-soft">No details given.</span>}
              </p>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <h2 className="mb-3 font-bold">Status</h2>
            <div className="flex flex-wrap gap-2">
              {LEAD_STATUSES.map((s) => (
                <button
                  key={s}
                  disabled={saving || s === lead.status}
                  onClick={() => save({ status: s }, `Status changed to ${s}`)}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                    s === lead.status ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-brand-600/50'
                  }`}
                >
                  {s === lead.status && <Check className="size-3.5" />}
                  {s}
                </button>
              ))}
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="mb-1 font-bold">Internal notes</h2>
            <p className="mb-3 text-xs text-ink-soft">Only visible in the admin — calls made, site-visit dates, quote amounts…</p>
            <textarea
              className="input min-h-36 resize-y"
              value={notes}
              maxLength={4000}
              placeholder="e.g. Called on Monday, site visit fixed for Thursday 11 AM"
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="mt-3 flex justify-end">
              <button className="btn-primary py-1.5" disabled={!notesDirty || saving} onClick={() => save({ notes: notes.trim() }, 'Notes saved')}>
                Save notes
              </button>
            </div>
          </section>

          <button className="flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-700" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="size-4" /> Delete enquiry
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this enquiry?"
        message={`The enquiry from ${lead.name} will be removed permanently.`}
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}

function Item({ icon: Icon, label, value, href, copy }) {
  const [copied, setCopied] = useState(false);
  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error('Could not copy');
    }
  };
  return (
    <div className="flex min-w-0 gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-bold tracking-wider text-ink-soft uppercase">{label}</dt>
        <dd className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          {href ? (
            <a href={href} className="truncate hover:text-brand-600">
              {value}
            </a>
          ) : (
            <span className="break-words">{value}</span>
          )}
          {copy && (
            <button className="shrink-0 text-ink-soft hover:text-ink" onClick={doCopy} aria-label={`Copy ${label.toLowerCase()}`} title="Copy">
              {copied ? <Check className="size-3.5 text-green-600" /> : <Copy className="size-3.5" />}
            </button>
          )}
        </dd>
      </div>
    </div>
  );
}
