import { useParams } from 'react-router-dom';
import { projectsApi } from '../lib/api';
import { PROJECT_CATEGORIES, PROJECT_STATUSES, cleanSlug, slugInput, slugify } from '../lib/constants';
import { useEntityForm } from '../lib/useEntityForm';
import FormShell, { Section } from '../components/FormShell';
import { Field, Select, TextArea, TextInput, Toggle } from '../components/Field';
import ListEditor from '../components/ListEditor';
import { GalleryUploader, ImageUploader } from '../components/ImageUploader';
import Spinner from '../components/Spinner';
import { ErrorBox } from './Dashboard';

const EMPTY = {
  title: '',
  slug: '',
  client: '',
  category: 'hospitality-retail',
  type: '',
  status: 'Handed Over',
  year: String(new Date().getFullYear()),
  city: '',
  state: '',
  description: '',
  scope: [],
  image: { url: '', publicId: null },
  gallery: [],
  featured: false,
  isPublished: true,
};

const fromServer = (p) => ({
  title: p.title,
  slug: p.slug,
  client: p.client || '',
  category: p.category,
  type: p.type || '',
  status: p.status,
  year: p.year || '',
  city: p.city || '',
  state: p.state || '',
  description: p.description || '',
  scope: p.scope || [],
  image: p.image || { url: '', publicId: null },
  gallery: p.gallery || [],
  featured: !!p.featured,
  isPublished: p.isPublished,
});

const toPayload = (v) => ({ ...v, slug: cleanSlug(v.slug) });

export default function ProjectForm() {
  const { id } = useParams();
  const f = useEntityForm({ resource: projectsApi, id, empty: EMPTY, fromServer, toPayload, listPath: '/projects', noun: 'Project' });
  const { values: v, set, errors } = f;

  if (f.loading) return <Spinner />;
  if (f.loadError) return <ErrorBox message={f.loadError} />;

  const text = (key, label, props = {}) => (
    <Field id={key} label={label} error={errors[key]} hint={props.hint}>
      <TextInput id={key} value={v[key]} error={errors[key]} onChange={(e) => set(key, e.target.value)} {...props} />
    </Field>
  );

  return (
    <FormShell
      backTo="/projects"
      backLabel="All projects"
      title={f.isNew ? 'New project' : v.title || 'Edit project'}
      subtitle="Shown in the Project Gallery; featured projects also appear on the Home page."
      onSubmit={f.save}
      saving={f.saving}
      dirty={f.dirty}
      isNew={f.isNew}
    >
      <div className="space-y-5">
        <Section title="Project" description="What was built, and for whom.">
          <Field id="title" label="Title *" error={errors.title}>
            <TextInput
              id="title"
              value={v.title}
              error={errors.title}
              maxLength={160}
              placeholder="e.g. McDonald's Drive-Thru — Poicha"
              onChange={(e) => {
                set('title', e.target.value);
                if (f.isNew) set('slug', slugify(e.target.value));
              }}
            />
          </Field>
          <Field id="slug" label="URL slug" error={errors.slug} hint="Used to identify the project in website links.">
            <TextInput id="slug" value={v.slug} error={errors.slug} className="font-mono" onChange={(e) => set('slug', slugInput(e.target.value))} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            {text('client', 'Client', { placeholder: 'e.g. Hardcastle Restaurants Pvt. Ltd.' })}
            {text('type', 'Project type', { placeholder: 'e.g. Highway Drive-Thru' })}
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field id="category" label="Category *" error={errors.category}>
              <Select id="category" value={v.category} error={errors.category} onChange={(e) => set('category', e.target.value)}>
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="status" label="Status" error={errors.status}>
              <Select id="status" value={v.status} onChange={(e) => set('status', e.target.value)}>
                {PROJECT_STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </Field>
            {text('year', 'Year', { inputMode: 'numeric', maxLength: 10, placeholder: '2025' })}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {text('city', 'City', { placeholder: 'e.g. Hyderabad' })}
            {text('state', 'State', { placeholder: 'e.g. Telangana' })}
          </div>
          <Field id="description" label="Description" error={errors.description} hint={`${v.description.length}/3000`}>
            <TextArea id="description" value={v.description} error={errors.description} maxLength={3000} onChange={(e) => set('description', e.target.value)} />
          </Field>
        </Section>

        <Section title="Scope of work" description="Listed in the project popup; the first three show on gallery cards.">
          <ListEditor id="scope" items={v.scope} onChange={(val) => set('scope', val)} placeholder="e.g. HVAC & Fire Safety" />
        </Section>

        <Section title="Images" description="The cover is used on cards; the gallery in the project popup.">
          <Field id="image" label="Cover image">
            <ImageUploader value={v.image} onChange={(val) => set('image', val)} label="Upload cover image" />
          </Field>
          <Field id="gallery" label={`Gallery (${v.gallery.length})`}>
            <GalleryUploader value={v.gallery} onChange={(val) => set('gallery', val)} />
          </Field>
        </Section>

        <Section title="Visibility">
          <Toggle checked={v.featured} onChange={(val) => set('featured', val)} label="Featured" description="Show on the Home page's featured projects." />
          <Toggle checked={v.isPublished} onChange={(val) => set('isPublished', val)} label="Show on the website" description="Turn off to keep it as a hidden draft." />
        </Section>
      </div>
    </FormShell>
  );
}
