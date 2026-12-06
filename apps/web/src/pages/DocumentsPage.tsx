import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  FileText,
  FolderKanban,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { Badge, Card } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';
import type { DocumentFileType, DocumentItem } from '../types/cogniva';

const FILE_TYPES: Array<'ALL' | DocumentFileType> = ['ALL', 'PDF', 'DOCX', 'TXT'];

export const DocumentsPage: React.FC = () => {
  const {
    documents,
    collections,
    addDocument,
    deleteDocument,
    assignDocumentCollection,
  } = useWorkspace();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'ALL' | DocumentFileType>('ALL');
  const [selectedCollection, setSelectedCollection] = useState<string>('ALL');
  const [uploadCollection, setUploadCollection] = useState<string>(collections[0]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(documents[0] ?? null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      const matchesType = selectedType === 'ALL' || doc.fileType === selectedType;
      const matchesCollection =
        selectedCollection === 'ALL' || doc.collection === selectedCollection;
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.collection.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q);
      return matchesType && matchesCollection && matchesQuery;
    });
  }, [documents, searchQuery, selectedType, selectedCollection]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    let addedCount = 0;
    let lastError: string | null = null;

    Array.from(files).forEach((file) => {
      const res = addDocument(file, uploadCollection);
      if (res.ok) {
        addedCount += 1;
      } else if (res.error) {
        lastError = res.error;
      }
    });

    if (lastError) {
      setUploadNotice({ tone: 'error', text: lastError });
    } else if (addedCount > 0) {
      setUploadNotice({
        tone: 'success',
        text: `Added ${addedCount} file${addedCount > 1 ? 's' : ''} to "${uploadCollection}" (Phase 1 UI preview).`,
      });
    }
  };

  const handleConfirmDelete = (docId: string) => {
    deleteDocument(docId);
    if (previewDoc?.id === docId) {
      setPreviewDoc(null);
    }
    setPendingDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Drag-and-Drop Upload Card */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-cogniva-text">
              Upload Knowledge Documents
            </h2>
            <p className="mt-0.5 text-xs text-cogniva-muted">
              Supports PDF, DOCX, and TXT up to 25 MB. Files are validated locally in Phase 1.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="upload-collection" className="text-xs text-cogniva-muted">
              Assign to:
            </label>
            <select
              id="upload-collection"
              value={uploadCollection}
              onChange={(e) => setUploadCollection(e.target.value)}
              className="rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3 py-2 text-xs font-medium text-cogniva-text focus:border-cogniva-primary focus:outline-none"
            >
              {collections.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
            isDragging
              ? 'border-cogniva-primary bg-cogniva-primary/10'
              : 'border-cogniva-border bg-cogniva-bg/50 hover:border-cogniva-secondary/40'
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cogniva-primary/30 bg-cogniva-primary/15 text-cogniva-secondary">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-medium text-cogniva-text">
            Drag and drop PDF, DOCX, or TXT files here
          </p>
          <p className="mt-1 text-xs text-cogniva-muted">
            Or browse from your computer to add documents to this workspace
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.docx,.txt"
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
            aria-label="Upload document files"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 rounded-xl bg-cogniva-primary px-4 py-2 text-xs font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
          >
            Choose Files
          </button>
        </div>

        {uploadNotice && (
          <div
            role="status"
            className={`mt-3 flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
              uploadNotice.tone === 'success'
                ? 'border-cogniva-success/40 bg-cogniva-success/10 text-cogniva-success'
                : 'border-cogniva-error/40 bg-cogniva-error/10 text-cogniva-error'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {uploadNotice.text}
            </span>
            <button
              type="button"
              onClick={() => setUploadNotice(null)}
              aria-label="Dismiss notice"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </Card>

      {/* Filter Toolbar + Library + Preview Split */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card className="p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cogniva-subtle" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search documents by name, topic, or collection..."
                  className="w-full rounded-xl border border-cogniva-border bg-cogniva-bg/70 py-2 pl-9 pr-3 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-xl border border-cogniva-border bg-cogniva-bg/70 p-1">
                  {FILE_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                        selectedType === type
                          ? 'bg-cogniva-primary text-white'
                          : 'text-cogniva-muted hover:text-cogniva-text'
                      }`}
                    >
                      {type === 'ALL' ? 'All Types' : type}
                    </button>
                  ))}
                </div>

                <select
                  aria-label="Filter by collection"
                  value={selectedCollection}
                  onChange={(e) => setSelectedCollection(e.target.value)}
                  className="rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3 py-2 text-xs text-cogniva-text focus:border-cogniva-primary focus:outline-none"
                >
                  <option value="ALL">All Collections</option>
                  {collections.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Document List */}
          <Card className="divide-y divide-cogniva-border overflow-hidden">
            <div className="flex items-center justify-between bg-cogniva-cardAlt/40 px-5 py-3 text-xs font-medium text-cogniva-muted">
              <span>
                Showing {filteredDocs.length} of {documents.length} documents
              </span>
              <span>PDF &bull; DOCX &bull; TXT</span>
            </div>

            {filteredDocs.length === 0 ? (
              <div className="p-10 text-center">
                <FileText className="mx-auto h-8 w-8 text-cogniva-subtle" />
                <p className="mt-3 text-sm font-medium text-cogniva-text">
                  No matching documents found
                </p>
                <p className="mt-1 text-xs text-cogniva-muted">
                  Clear your search filters or upload a new file above.
                </p>
              </div>
            ) : (
              filteredDocs.map((doc) => {
                const isSelected = previewDoc?.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    className={`flex flex-col justify-between gap-4 p-4 transition sm:flex-row sm:items-center ${
                      isSelected ? 'bg-cogniva-primary/10' : 'hover:bg-cogniva-cardAlt/40'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-cogniva-primary/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cogniva-secondary">
                          {doc.fileType}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="truncate text-left text-sm font-semibold text-cogniva-text hover:text-cogniva-secondary"
                        >
                          {doc.name}
                        </button>
                        <Badge
                          tone={
                            doc.status === 'Indexed'
                              ? 'success'
                              : doc.status === 'Processing'
                                ? 'warning'
                                : 'neutral'
                          }
                        >
                          {doc.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-cogniva-muted">
                        {doc.pages} pages &bull; {doc.sizeLabel} &bull; Uploaded {doc.uploadedAt}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Collection for ${doc.name}`}
                        value={doc.collection}
                        onChange={(e) => assignDocumentCollection(doc.id, e.target.value)}
                        className="rounded-lg border border-cogniva-border bg-cogniva-bg/70 px-2.5 py-1.5 text-xs text-cogniva-muted focus:border-cogniva-primary focus:outline-none"
                      >
                        {collections.map((col) => (
                          <option key={col} value={col}>
                            {col}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-cogniva-border bg-cogniva-cardAlt px-2.5 py-1.5 text-xs font-medium text-cogniva-text hover:border-cogniva-secondary/40"
                      >
                        <Eye className="h-3.5 w-3.5 text-cogniva-secondary" />
                        Preview
                      </button>

                      {pendingDeleteId === doc.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(doc.id)}
                            className="rounded-lg bg-cogniva-error/20 px-2.5 py-1.5 text-xs font-semibold text-cogniva-error hover:bg-cogniva-error/30"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="rounded-lg border border-cogniva-border px-2 py-1.5 text-xs text-cogniva-muted hover:text-cogniva-text"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(doc.id)}
                          className="rounded-lg border border-cogniva-border bg-cogniva-cardAlt p-1.5 text-cogniva-muted hover:border-cogniva-error/40 hover:text-cogniva-error"
                          aria-label={`Delete ${doc.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </Card>
        </div>

        {/* Document Preview & Metadata Inspector */}
        <Card className="h-fit p-5">
          {previewDoc ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge tone="primary">{previewDoc.fileType} Document</Badge>
                  <h3 className="mt-2 break-all text-base font-semibold text-cogniva-text">
                    {previewDoc.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="rounded-lg p-1 text-cogniva-muted hover:bg-cogniva-cardAlt hover:text-cogniva-text"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-cogniva-border bg-cogniva-cardAlt/60 p-3">
                  <p className="text-cogniva-muted">Pages</p>
                  <p className="mt-1 font-semibold text-cogniva-text">{previewDoc.pages}</p>
                </div>
                <div className="rounded-xl border border-cogniva-border bg-cogniva-cardAlt/60 p-3">
                  <p className="text-cogniva-muted">File Size</p>
                  <p className="mt-1 font-semibold text-cogniva-text">{previewDoc.sizeLabel}</p>
                </div>
                <div className="col-span-2 flex items-center justify-between rounded-xl border border-cogniva-border bg-cogniva-cardAlt/60 p-3">
                  <span className="inline-flex items-center gap-1.5 text-cogniva-muted">
                    <FolderKanban className="h-3.5 w-3.5 text-cogniva-secondary" />
                    Collection
                  </span>
                  <span className="font-medium text-cogniva-text">{previewDoc.collection}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-cogniva-muted">
                  Summary
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-cogniva-text">
                  {previewDoc.summary}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-cogniva-muted">
                  Extracted Passage Preview
                </h4>
                <div className="mt-1.5 rounded-xl border border-cogniva-border bg-cogniva-bg/70 p-3.5 font-mono text-xs leading-relaxed text-cogniva-muted">
                  {previewDoc.previewExcerpt}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate('/chat', {
                    state: {
                      initialPrompt: `Summarize key points from ${previewDoc.name}`,
                      focusCollection: previewDoc.collection,
                    },
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cogniva-primary py-2.5 text-xs font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
              >
                <Sparkles className="h-4 w-4" />
                Ask AI About This Document
              </button>
            </div>
          ) : (
            <div className="py-12 text-center">
              <Eye className="mx-auto h-8 w-8 text-cogniva-subtle" />
              <p className="mt-3 text-sm font-medium text-cogniva-text">
                Select a document to preview
              </p>
              <p className="mt-1 text-xs text-cogniva-muted">
                Click any document row to inspect metadata and sample text.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
