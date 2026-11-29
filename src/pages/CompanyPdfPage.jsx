import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  FileText,
  UploadCloud,
  ExternalLink,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  RefreshCw,
  Clock,
  HardDrive,
} from 'lucide-react';
import { companyPdfApi } from '../lib/api';
import { timeAgo } from '../lib/constants';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';
import ConfirmDialog from '../components/ConfirmDialog';

const formatBytes = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
};

export default function CompanyPdfPage() {
  const [loading, setLoading] = useState(true);
  const [pdfData, setPdfData] = useState(null);
  const [error, setError] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [savingTitle, setSavingTitle] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef(null);

  const loadPdf = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await companyPdfApi.get();
      setPdfData(data);
      if (data?.title) setTitle(data.title);
      else setTitle('Comfort Space Company Profile');
    } catch (err) {
      setError(err.message || 'Failed to load company PDF');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPdf();
  }, []);

  const handleFileSelect = (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Invalid file format. Only PDF files (.pdf) are allowed.');
      return;
    }
    if (file.size > 35 * 1024 * 1024) {
      toast.error('File exceeds maximum size limit (35 MB).');
      return;
    }
    setSelectedFile(file);
    if (!title || title === 'Comfort Space Company Profile') {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelect(file);
  };

  const handleSaveTitleOnly = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a valid title');
      return;
    }
    try {
      setSavingTitle(true);
      const res = await companyPdfApi.update({ title: title.trim() });
      setPdfData((prev) => (prev ? { ...prev, title: res.title } : res));
      toast.success('Document title updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to update title');
    } finally {
      setSavingTitle(false);
    }
  };

  const handleUploadOrReplace = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a PDF file first');
      return;
    }

    try {
      setUploading(true);
      const res = await companyPdfApi.upload(selectedFile, title.trim());
      setPdfData(res);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast.success('Company PDF uploaded and replaced successfully!');
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await companyPdfApi.remove();
      setPdfData(null);
      setSelectedFile(null);
      setTitle('');
      toast.success('Company PDF removed successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to delete PDF');
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const fileViewerUrl = companyPdfApi.getFileUrl();

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Company Profile PDF"
        subtitle="Manage the single official company profile PDF displayed across the website."
      >
        <a
          href="http://localhost:5173/brochure.html"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
          title="Open interactive 21-slide corporate brochure deck with print-to-PDF"
        >
          <ExternalLink className="size-4" />
          Master Brochure Deck (21 Slides)
        </a>
        {pdfData && (
          <a
            href={fileViewerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
          >
            <ExternalLink className="size-4" />
            View Live in Browser
          </a>
        )}
      </PageHeader>

      {/* Singleton Explanation Alert */}
      <div className="rounded-2xl border border-brand-500/30 bg-brand-50/60 p-4 text-sm text-brand-700 sm:flex sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <FileCheck className="size-5 shrink-0 text-brand-600" />
          <div>
            <strong>Single PDF Management</strong>: Only one company brochure/profile PDF is active at any time. Uploading or editing a new PDF will automatically replace the existing one across the website.
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center gap-3">
          <AlertCircle className="size-5 shrink-0" />
          <span>{error}</span>
          <button onClick={loadPdf} className="ml-auto underline font-semibold">
            Retry
          </button>
        </div>
      )}

      {/* Current Active PDF Card */}
      {pdfData ? (
        <div className="card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-red-500/10 text-red-600 border border-red-500/20 shadow-sm">
                <FileText className="size-8" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-ink">{pdfData.title || 'Company Profile'}</h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="size-3" /> Active on Website
                  </span>
                </div>
                <p className="text-sm text-ink-soft flex items-center gap-2 font-mono">
                  {pdfData.originalName || pdfData.filename}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-ink-soft pt-1">
                  <span className="inline-flex items-center gap-1">
                    <HardDrive className="size-3.5" />
                    {formatBytes(pdfData.size)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" />
                    {pdfData.updatedAt ? `Updated ${timeAgo(pdfData.updatedAt)}` : 'Active'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0">
              <a
                href={fileViewerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost text-xs"
              >
                <ExternalLink className="size-3.5" /> Open in Browser
              </a>
              <a
                href={fileViewerUrl}
                download={pdfData.originalName || 'Company-Profile.pdf'}
                className="btn-ghost text-xs"
              >
                <Download className="size-3.5" /> Download
              </a>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="btn-danger text-xs px-3"
                title="Delete PDF"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-8 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-full bg-slate-100 text-slate-500">
            <FileText className="size-6" />
          </div>
          <h3 className="mt-3 text-base font-bold text-ink">No PDF Uploaded Yet</h3>
          <p className="mt-1 text-sm text-ink-soft">
            Upload your company brochure or profile PDF below. It will immediately be available to visitors on the website.
          </p>
        </div>
      )}

      {/* Edit & Replace Form */}
      <div className="card p-6 space-y-6">
        <div className="border-b border-line pb-4">
          <h2 className="text-base font-bold text-ink">
            {pdfData ? 'Edit Details & Replace PDF' : 'Upload Company Profile PDF'}
          </h2>
          <p className="text-xs text-ink-soft mt-0.5">
            Modify the document title or upload a replacement PDF file.
          </p>
        </div>

        {/* Title Edit Form */}
        <form onSubmit={handleSaveTitleOnly} className="space-y-4">
          <div>
            <label htmlFor="pdf-title" className="label">
              Document Display Title
            </label>
            <div className="flex gap-3">
              <input
                id="pdf-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Comfort Space Designs - Company Profile"
                className="input flex-1"
                required
              />
              {pdfData && (
                <button
                  type="submit"
                  disabled={savingTitle || !title.trim() || title.trim() === pdfData.title}
                  className="btn-dark shrink-0"
                >
                  {savingTitle ? (
                    <>
                      <RefreshCw className="size-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    'Save Title'
                  )}
                </button>
              )}
            </div>
            <p className="text-xs text-ink-soft mt-1">
              This title is displayed on buttons, cards, and browser tabs.
            </p>
          </div>
        </form>

        {/* File Upload / Replace Dropzone */}
        <div className="space-y-3 pt-2">
          <label className="label">
            {pdfData ? 'Replace PDF Document (PDF only)' : 'Upload PDF Document (PDF only)'}
          </label>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
              isDragging
                ? 'border-brand-600 bg-brand-50'
                : 'border-slate-300 hover:border-brand-500 hover:bg-slate-50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />

            <div className="mx-auto grid size-12 place-items-center rounded-full bg-brand-50 text-brand-600 mb-3">
              <UploadCloud className="size-6" />
            </div>

            <p className="text-sm font-semibold text-ink">
              Click to select or drag & drop a PDF here
            </p>
            <p className="text-xs text-ink-soft mt-1">
              PDF documents only • Maximum file size 35 MB
            </p>
          </div>

          {/* Staged File Preview */}
          {selectedFile && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-in fade-in duration-200">
              <div className="flex items-center gap-3 min-w-0">
                <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-600 text-white">
                  <FileText className="size-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink truncate">
                    Ready to upload: {selectedFile.name}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {formatBytes(selectedFile.size)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="btn-ghost text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUploadOrReplace}
                  disabled={uploading}
                  className="btn-primary text-xs"
                >
                  {uploading ? (
                    <>
                      <RefreshCw className="size-3.5 animate-spin" /> Uploading...
                    </>
                  ) : pdfData ? (
                    'Replace Active PDF'
                  ) : (
                    'Upload PDF'
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        open={confirmDelete}
        title="Delete Company Profile PDF?"
        message="Are you sure you want to remove the current company profile PDF? Users clicking the brochure link will see a fallback notice until a new PDF is uploaded."
        confirmLabel={deleting ? 'Deleting...' : 'Delete PDF'}
        danger
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
