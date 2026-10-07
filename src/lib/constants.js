export const PROJECT_CATEGORIES = [
  { value: 'hospitality-retail', label: 'Hospitality, F&B & Retail' },
  { value: 'corporate-banking', label: 'Corporate, Banking & Infrastructure' },
];

export const PROJECT_STATUSES = ['Handed Over', 'Ongoing'];

export const categoryLabel = (value) => PROJECT_CATEGORIES.find((c) => c.value === value)?.label || value;

/** Font Awesome icons that suit the business; any other fa-* name can still be typed in. */
export const ICON_CHOICES = [
  'fa-building-columns', 'fa-key', 'fa-clipboard-check', 'fa-shield-halved', 'fa-couch',
  'fa-screwdriver-wrench', 'fa-helmet-safety', 'fa-trowel-bricks', 'fa-compass-drafting',
  'fa-pen-ruler', 'fa-ruler-combined', 'fa-bolt', 'fa-faucet-drip', 'fa-fan', 'fa-network-wired',
  'fa-fire-extinguisher', 'fa-building', 'fa-store', 'fa-burger', 'fa-utensils', 'fa-mug-hot',
  'fa-landmark', 'fa-briefcase', 'fa-industry', 'fa-leaf', 'fa-paint-roller', 'fa-hammer',
  'fa-kitchen-set', 'fa-layer-group', 'fa-headset',
];

/** Turns a title into a URL slug, matching what the backend generates. */
export const slugify = (text) =>
  text
    .toString()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);

/** Cleans a slug while it is being typed (keeps a trailing dash so words can be joined). */
export const slugInput = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+/, '')
    .slice(0, 80);

/** Final slug sent to the server (no leading/trailing dashes); empty lets the server derive one. */
export const cleanSlug = (text) => (text || '').replace(/^-+|-+$/g, '') || undefined;

/* ---- enquiries ---- */
export const LEAD_STATUSES = ['New', 'Contacted', 'Quoted', 'Won', 'Lost'];

/** badge colours per status */
export const LEAD_TONES = {
  New: 'bg-brand-600 text-white',
  Contacted: 'bg-sky-50 text-sky-700',
  Quoted: 'bg-violet-50 text-violet-700',
  Won: 'bg-green-50 text-green-700',
  Lost: 'bg-slate-100 text-ink-soft',
};

/** "just now", "5 min ago", "3 h ago", "2 days ago", then the date */
export const timeAgo = (date) => {
  const s = Math.max(0, (Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} day${s < 2 * 86400 ? '' : 's'} ago`;
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const fullDate = (date) =>
  new Date(date).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
