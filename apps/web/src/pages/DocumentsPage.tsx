import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  FileText,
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
      {/* Compact Drag-and-Drop Upload Strip */}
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
        className={`rounded-2xl border px-5 py-4 transition ${
          isDragging
            ? 'border-cogniva-primary bg-cogniva-primary/10'
            : 'border-white/[0.08] bg-cogniva-card/90'
        }`}
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cogniva-primary/15 text-cogniva-secondary">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-cogniva-text">
                Upload Knowledge Documents
              </h2>
              <p className="text-xs text-cogniva-muted">
                Drag and drop PDF, DOCX, or TXT (max 25 MB) or browse files.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Target collection for upload"
              value={uploadCollection}
              onChange={(e) => setUploadCollection(e.target.value)}
              className="rounded-xl border border-white/[0.08] bg-cogniva-bg/70 px-3 py-2 text-xs text-cogniva-text focus:border-cogniva-primary focus:outline-none"
            >
              {collections.map((col) => (
                <option key={col} value={col} className="bg-cogniva-card">
                  {col}
                </option>
              ))}
            </select>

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
              className="rounded-xl bg-cogniva-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-cogniva-primaryHover"
            >
              Choose Files
            </button>
          </div>
        </div>

        {uploadNotice && (
          <div
            role="status"
            className={`mt-3 flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs ${
              uploadNotice.tone === 'success'
                ? 'border-cogniva-success/35 bg-cogniva-success/10 text-cogniva-success'
                : 'border-cogniva-error/35 bg-cogniva-error/10 text-cogniva-error'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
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
      </div>

      {/* Main Split: Library + Preview */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          {/* Search & Filter Header */}
          <div className="flex flex-col gap-3 border-b border-white/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cogniva-subtle" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents by name, topic, or collection..."
                className="w-full rounded-xl border border-white/[0.08] bg-cogniva-bg/70 py-2 pl-9 pr-3 text-xs text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-xl border border-white/[0.08] bg-cogniva-bg/70 p-0.5">
                {FILE_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                      selectedType === type
                        ? 'bg-cogniva-primary text-white'
                        : 'text-cogniva-muted hover:text-cogniva-text'
                    }`}
                  >
                    {type === 'ALL' ? 'All' : type}
                  </button>
                ))}
              </div>

              <select
                aria-label="Filter by collection"
                value={selectedCollection}
                onChange={(e) => setSelectedCollection(e.target.value)}
                className="rounded-xl border border-white/[0.08] bg-cogniva-bg/70 px-3 py-1.5 text-xs text-cogniva-text focus:border-cogniva-primary focus:outline-none"
              >
                <option value="ALL" className="bg-cogniva-card">
                  All Collections
                </option>
                {collections.map((col) => (
                  <option key={col} value={col} className="bg-cogniva-card">
                    {col}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Document Rows */}
          {filteredDocs.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="mx-auto h-7 w-7 text-cogniva-subtle" />
              <p className="mt-3 text-sm font-medium text-cogniva-text">
                No matching documents
              </p>
              <p className="mt-1 text-xs text-cogniva-muted">
                Adjust your search or upload a file above.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {filteredDocs.map((doc) => {
                const isSelected = previewDoc?.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    className={`flex flex-col justify-between gap-3 px-5 py-4 transition sm:flex-row sm:items-center ${
                      isSelected ? 'bg-cogniva-primary/10' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-medium text-cogniva-secondary">
                          {doc.fileType}
                        </span>
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="truncate text-left text-sm font-medium text-cogniva-text hover:text-cogniva-secondary"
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
                      <p className="mt-1 text-xs text-cogniva-subtle">
                        {doc.pages} pages &bull; {doc.sizeLabel} &bull; {doc.uploadedAt}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Collection for ${doc.name}`}
                        value={doc.collection}
                        onChange={(e) => assignDocumentCollection(doc.id, e.target.value)}
                        className="rounded-lg border border-white/[0.08] bg-cogniva-bg/70 px-2.5 py-1.5 text-xs text-cogniva-muted focus:border-cogniva-primary focus:outline-none"
                      >
                        {collections.map((col) => (
                          <option key={col} value={col} className="bg-cogniva-card">
                            {col}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-cogniva-text hover:bg-white/[0.07]"
                      >
                        <Eye className="h-3.5 w-3.5 text-cogniva-secondary" />
                        Preview
                      </button>

                      {pendingDeleteId === doc.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(doc.id)}
                            className="rounded-lg bg-cogniva-error/20 px-2.5 py-1.5 text-xs font-semibold text-cogniva-error"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="rounded-lg px-2 py-1.5 text-xs text-cogniva-muted hover:text-cogniva-text"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(doc.id)}
                          className="rounded-lg p-1.5 text-cogniva-subtle hover:bg-cogniva-error/10 hover:text-cogniva-error"
                          aria-label={`Delete ${doc.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Clean Document Preview Inspector */}
        <Card className="h-fit p-5 sm:p-6">
          {previewDoc ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Badge tone="primary">{previewDoc.fileType} Document</Badge>
                  <h3 className="mt-2.5 break-all text-sm font-semibold text-cogniva-text">
                    {previewDoc.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="rounded-lg p-1 text-cogniva-subtle hover:bg-white/[0.05] hover:text-cogniva-text"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 border-y border-white/[0.06] py-3 text-xs">
                <div>
                  <p className="text-cogniva-subtle">Pages</p>
                  <p className="mt-0.5 font-semibold text-cogniva-text">{previewDoc.pages}</p>
                </div>
                <div>
                  <p className="text-cogniva-subtle">Size</p>
                  <p className="mt-0.5 font-semibold text-cogniva-text">{previewDoc.sizeLabel}</p>
                </div>
                <div>
                  <p className="text-cogniva-subtle">Collection</p>
                  <p className="mt-0.5 truncate font-semibold text-cogniva-text">
                    {previewDoc.collection}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-cogniva-subtle">
                  Summary
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-cogniva-muted">
                  {previewDoc.summary}
                </p>
              </div>

              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-cogniva-subtle">
                  Passage Preview
                </h4>
                <div className="mt-1.5 rounded-xl bg-cogniva-bg/80 p-3.5 font-mono text-xs leading-relaxed text-cogniva-muted">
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cogniva-primary py-2.5 text-xs font-semibold text-white transition hover:bg-cogniva-primaryHover"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI About This Document
              </button>
            </div>
          ) : (
            <div className="py-12 text-center">
              <Eye className="mx-auto h-7 w-7 text-cogniva-subtle" />
              <p className="mt-3 text-sm font-medium text-cogniva-text">
                Select a document
              </p>
              <p className="mt-1 text-xs text-cogniva-muted">
                Click any document to inspect metadata and passage excerpts.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
