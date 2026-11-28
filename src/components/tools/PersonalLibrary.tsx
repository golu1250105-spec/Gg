import { useCallback, useEffect, useState } from 'react';
import { FolderHeart, Plus, Search, Trash2, X } from 'lucide-react';
import type { LibraryItem, LibraryItemType } from '../../types';
import { api } from '../../lib/api';
import { CopyButton, ErrorBanner, SectionHeader } from '../ui/Common';

const FILTERS: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'script', label: 'Scripts' },
  { id: 'titles', label: 'Titles' },
  { id: 'idea', label: 'Ideas' },
  { id: 'research', label: 'Research' },
  { id: 'seo', label: 'SEO' },
  { id: 'thumbnail', label: 'Thumbnails' },
  { id: 'plan', label: 'Plans' },
];

export function PersonalLibrary() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [query, setQuery] = useState('');
  const [activeType, setActiveType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<LibraryItem | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<LibraryItemType>('idea');
  const [newContent, setNewContent] = useState('');
  const [savingNew, setSavingNew] = useState(false);

  const loadItems = useCallback(async (searchQuery: string, typeFilter: string) => {
    setLoading(true);
    setError(null);
    try {
      const list = await api.listLibrary(searchQuery, typeFilter);
      setItems(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load library items.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadItems(query, activeType);
    }, 150);
    return () => clearTimeout(timer);
  }, [query, activeType, loadItems]);

  const handleDelete = async (id: string) => {
    try {
      await api.deleteFromLibrary(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (selectedItem?.id === id) setSelectedItem(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete item.');
    }
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    setSavingNew(true);
    try {
      const created = await api.saveToLibrary({
        type: newType,
        title: newTitle.trim(),
        summary: 'Manual creator note',
        content: newContent.trim(),
        tags: ['Custom Note'],
      });
      setItems((prev) => [created, ...prev]);
      setNewTitle('');
      setNewContent('');
      setShowAddForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save note.');
    } finally {
      setSavingNew(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <SectionHeader
          title="Personal Library"
          description="Search, manage, and copy your saved scripts, Hindi/Hinglish titles, viral ideas, research briefs, and plans."
        />
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Note</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreateCustom}
          className="p-4 sm:p-5 rounded-2xl bg-[#0B0C14] border border-violet-500/30 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Save New Idea, Title, or Script</h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close note form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Title or topic..."
              className="sm:col-span-3 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as LibraryItemType)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#050508] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              <option value="idea" className="bg-[#0B0C14]">Idea</option>
              <option value="titles" className="bg-[#0B0C14]">Title</option>
              <option value="script" className="bg-[#0B0C14]">Script</option>
              <option value="research" className="bg-[#0B0C14]">Research</option>
            </select>
          </div>
          <textarea
            rows={4}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Write your script lines, hooks, or notes..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#050508] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingNew}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-sm font-semibold text-white cursor-pointer"
            >
              {savingNew ? 'Saving...' : 'Save to Library'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved scripts, titles, ideas, research..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl bg-[#0B0C14] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveType(f.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeType === f.id
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                  : 'bg-[#0B0C14] border border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={() => loadItems(query, activeType)} />}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-36 rounded-2xl bg-[#0B0C14] border border-white/[0.08] animate-pulse"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#0B0C14] border border-white/[0.08] text-center space-y-2.5">
          <FolderHeart className="w-8 h-8 text-violet-400 mx-auto" />
          <h3 className="text-base font-semibold text-white">Your Personal Library is Empty</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Click Save inside any tool (Trending Radar, Title Generator, Script Generator, Research, or Planner) or add a custom note above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="p-5 rounded-2xl bg-[#0B0C14] border border-white/[0.08] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="uppercase tracking-wider text-violet-300 font-semibold">
                      {item.type}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h3 className="text-base font-semibold text-white leading-snug">{item.title}</h3>
                {item.summary && <p className="text-xs text-slate-400">{item.summary}</p>}
                <p className="text-xs sm:text-sm text-slate-300 line-clamp-3 whitespace-pre-line leading-relaxed pt-1">
                  {item.content}
                </p>
              </div>

              <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
                <CopyButton text={`${item.title}\n\n${item.content}`} label="Copy" />
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-slate-200 whitespace-nowrap cursor-pointer"
                >
                  Open Full View
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="w-full sm:max-w-2xl max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#0B0C14] border border-white/15 p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs uppercase tracking-wider text-violet-300 font-semibold">
                  {selectedItem.type} · {new Date(selectedItem.createdAt).toLocaleString()}
                </span>
                <h3 className="text-xl font-bold text-white">{selectedItem.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.06] text-slate-300 hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <pre className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-sans bg-[#050508] p-4 rounded-xl border border-white/[0.08]">
              {selectedItem.content}
            </pre>

            <div className="flex items-center justify-end gap-2">
              <CopyButton text={`${selectedItem.title}\n\n${selectedItem.content}`} label="Copy All" />
              <button
                type="button"
                onClick={() => handleDelete(selectedItem.id)}
                className="min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
