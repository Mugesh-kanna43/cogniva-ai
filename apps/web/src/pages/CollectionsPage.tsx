import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  FolderPlus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Badge, Card } from '../components/ui/Primitives';
import { useWorkspace } from '../context/WorkspaceContext';

export const CollectionsPage: React.FC = () => {
  const {
    collections,
    documents,
    createCollection,
    assignDocumentCollection,
  } = useWorkspace();
  const navigate = useNavigate();

  const [selectedCollection, setSelectedCollection] = useState<string>(collections[0]);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [searchInside, setSearchInside] = useState('');
  const [docToAddId, setDocToAddId] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const docsInCollection = useMemo(() => {
    const q = searchInside.trim().toLowerCase();
    return documents.filter(
      (doc) =>
        doc.collection === selectedCollection &&
        (!q ||
          doc.name.toLowerCase().includes(q) ||
          doc.summary.toLowerCase().includes(q))
    );
  }, [documents, selectedCollection, searchInside]);

  const docsOutsideCollection = useMemo(
    () => documents.filter((doc) => doc.collection !== selectedCollection),
    [documents, selectedCollection]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createCollection(newCollectionName);
    if (!res.ok) {
      setNotice(res.error ?? 'Could not create collection.');
      return;
    }
    const created = newCollectionName.trim();
    setSelectedCollection(created);
    setNewCollectionName('');
    setNotice(`Created collection "${created}".`);
  };

  const handleAddExistingDoc = () => {
    const targetId = docToAddId || docsOutsideCollection[0]?.id;
    if (!targetId) return;
    assignDocumentCollection(targetId, selectedCollection);
    setDocToAddId('');
  };

  return (
    <div className="space-y-6">
      {/* Create Collection Bar */}
      <Card className="p-5">
        <form
          onSubmit={handleCreate}
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 className="text-base font-semibold text-cogniva-text">
              Knowledge Collections
            </h2>
            <p className="text-xs text-cogniva-muted">
              Organize documents into focused topics and launch collection-scoped AI chat.
            </p>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              placeholder="New collection name..."
              className="w-full rounded-xl border border-cogniva-border bg-cogniva-bg/70 px-3.5 py-2 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none sm:w-56"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-cogniva-primary px-4 py-2 text-xs font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
            >
              <FolderPlus className="h-4 w-4" />
              Create Collection
            </button>
          </div>
        </form>
        {notice && (
          <p className="mt-3 text-xs text-cogniva-secondary">{notice}</p>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Collection List */}
        <Card className="p-4">
          <h3 className="px-1 text-xs font-semibold uppercase tracking-wider text-cogniva-muted">
            All Collections ({collections.length})
          </h3>
          <div className="mt-3 space-y-2">
            {collections.map((col) => {
              const count = documents.filter((d) => d.collection === col).length;
              const isSelected = col === selectedCollection;
              return (
                <button
                  key={col}
                  type="button"
                  onClick={() => setSelectedCollection(col)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
                    isSelected
                      ? 'border-cogniva-primary bg-cogniva-primary/15 text-cogniva-text'
                      : 'border-cogniva-border bg-cogniva-cardAlt/50 text-cogniva-muted hover:text-cogniva-text'
                  }`}
                >
                  <span className="flex items-center gap-2.5 text-sm font-medium">
                    <FolderKanban className="h-4 w-4 text-cogniva-secondary" />
                    {col}
                  </span>
                  <Badge tone={isSelected ? 'primary' : 'neutral'}>{count}</Badge>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Active Collection Detail */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cogniva-border pb-4">
            <div>
              <h3 className="text-lg font-semibold text-cogniva-text">
                {selectedCollection}
              </h3>
              <p className="text-xs text-cogniva-muted">
                {docsInCollection.length} document{docsInCollection.length === 1 ? '' : 's'} in
                this view
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                navigate('/chat', {
                  state: {
                    focusCollection: selectedCollection,
                    initialPrompt: `Summarize key knowledge inside ${selectedCollection}`,
                  },
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-cogniva-primary px-4 py-2 text-xs font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask AI in Collection
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cogniva-subtle" />
              <input
                type="text"
                value={searchInside}
                onChange={(e) => setSearchInside(e.target.value)}
                placeholder={`Search within ${selectedCollection}...`}
                className="w-full rounded-xl border border-cogniva-border bg-cogniva-bg/70 py-2 pl-9 pr-3 text-xs text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
              />
            </div>

            {docsOutsideCollection.length > 0 && (
              <div className="flex gap-2">
                <select
                  aria-label="Add existing document to collection"
                  value={docToAddId || docsOutsideCollection[0].id}
                  onChange={(e) => setDocToAddId(e.target.value)}
                  className="rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3 py-2 text-xs text-cogniva-text focus:border-cogniva-primary focus:outline-none"
                >
                  {docsOutsideCollection.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddExistingDoc}
                  className="rounded-xl border border-cogniva-border bg-cogniva-cardAlt px-3 py-2 text-xs font-medium text-cogniva-secondary hover:border-cogniva-secondary/40"
                >
                  Add Doc
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            {docsInCollection.length === 0 ? (
              <div className="rounded-xl border border-cogniva-border bg-cogniva-bg/50 p-8 text-center text-xs text-cogniva-muted">
                No documents currently assigned to {selectedCollection}. Use &ldquo;Add Doc&rdquo;
                above or upload in Document Library.
              </div>
            ) : (
              docsInCollection.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-cogniva-border bg-cogniva-cardAlt/50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-cogniva-text">{doc.name}</p>
                    <p className="mt-0.5 text-xs text-cogniva-muted">
                      {doc.fileType} &bull; {doc.pages} pages &bull; {doc.sizeLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="success">{doc.status}</Badge>
                    {collections.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const fallback =
                            collections.find((c) => c !== selectedCollection) ??
                            selectedCollection;
                          assignDocumentCollection(doc.id, fallback);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-cogniva-border px-2.5 py-1.5 text-xs text-cogniva-muted hover:text-cogniva-error"
                        title="Move out of this collection"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
