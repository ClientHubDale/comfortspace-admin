import { useParams } from 'react-router-dom';
import { servicesApi } from '../lib/api';
import { cleanSlug, slugInput, slugify } from '../lib/constants';
import { useEntityForm } from '../lib/useEntityForm';
import FormShell, { Section } from '../components/FormShell';
import { Field, TextArea, TextInput, Toggle } from '../components/Field';
import ListEditor from '../components/ListEditor';
import IconPicker from '../components/IconPicker';
import { ImageUploader } from '../components/ImageUploader';
import Spinner from '../components/Spinner';
import { ErrorBox } from './Dashboard';

const EMPTY = {
  title: '',
  slug: '',
  subtitle: '',
  summary: '',
  features: [],
  icon: 'fa-briefcase',
  image: { url: '', publicId: null },
  isPublished: true,
};

const fromServer = (s) => ({
  title: s.title,
  slug: s.slug,
  subtitle: s.subtitle || '',
  summary: s.summary || '',
  features: s.features || [],
  icon: s.icon || 'fa-briefcase',
  image: s.image || { url: '', publicId: null },
  isPublished: s.isPublished,
});

const toPayload = (v) => ({ ...v, slug: cleanSlug(v.slug) });

export default function ServiceForm() {
  const { id } = useParams();
  const f = useEntityForm({ resource: servicesApi, id, empty: EMPTY, fromServer, toPayload, listPath: '/services', noun: 'Service' });
  const { values: v, set, errors } = f;

  if (f.loading) return <Spinner />;
  if (f.loadError) return <ErrorBox message={f.loadError} />;

  return (
    <FormShell
      backTo="/services"
      backLabel="All services"
      title={f.isNew ? 'New service' : v.title || 'Edit service'}
      subtitle="Shown on the Home page, the Services page and in the Services menu."
      onSubmit={f.save}
      saving={f.saving}
      dirty={f.dirty}
      isNew={f.isNew}
    >
      <div className="space-y-5">
        <Section title="Basics" description="The name and short descriptions visitors read.">
          <Field id="title" label="Title *" error={errors.title}>
            <TextInput
              id="title"
              value={v.title}
              error={errors.title}
              maxLength={120}
              placeholder="e.g. Civil Construction"
              onChange={(e) => {
                set('title', e.target.value);
                if (f.isNew) set('slug', slugify(e.target.value));
              }}
            />
          </Field>
          <Field id="slug" label="URL slug" error={errors.slug} hint="Used in website links (#svc-…). Changing it breaks old links to this service.">
            <TextInput id="slug" value={v.slug} error={errors.slug} className="font-mono" onChange={(e) => set('slug', slugInput(e.target.value))} placeholder="civil-construction" />
          </Field>
          <Field id="subtitle" label="Subtitle" error={errors.subtitle}>
            <TextInput id="subtitle" value={v.subtitle} error={errors.subtitle} maxLength={160} placeholder="e.g. Commercial, Residential & Infrastructure" onChange={(e) => set('subtitle', e.target.value)} />
          </Field>
          <Field id="summary" label="Summary" error={errors.summary} hint={`${v.summary.length}/1200`}>
            <TextArea id="summary" value={v.summary} error={errors.summary} maxLength={1200} onChange={(e) => set('summary', e.target.value)} />
          </Field>
        </Section>

        <Section title="Key features" description="Bullet points listed on the service card. Four works best.">
          <ListEditor id="features" items={v.features} onChange={(val) => set('features', val)} placeholder="Add a feature and press Enter" />
          {errors.features && <p className="text-xs font-semibold text-red-600">{errors.features}</p>}
        </Section>

        <Section title="Icon & image" description="The icon appears on cards and in the menu; the image on the Services page.">
          <Field id="icon" label="Icon" error={errors.icon}>
            <IconPicker id="icon" value={v.icon} error={errors.icon} onChange={(val) => set('icon', val)} />
          </Field>
          <Field id="image" label="Image">
            <ImageUploader value={v.image} onChange={(val) => set('image', val)} />
          </Field>
        </Section>

        <Section title="Visibility">
          <Toggle checked={v.isPublished} onChange={(val) => set('isPublished', val)} label="Show on the website" description="Turn off to keep it as a hidden draft." />
        </Section>
      </div>
    </FormShell>
  );
}
