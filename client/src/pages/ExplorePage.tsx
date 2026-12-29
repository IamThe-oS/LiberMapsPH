import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../api/client';
import { LIBRARY_TYPES, type Library } from '../types/library';
import { LibraryCard } from '../components/LibraryCard';
import { LibraryMap } from '../components/LibraryMap';
import { LibraryDetailSheet } from '../components/LibraryDetailSheet';

export function ExplorePage() {
  const [libraries, setLibraries] = useState<Library[]>([]);
  const [selected, setSelected] = useState<Library | null>(null);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<string>('All');
  const [openNow, setOpenNow] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLibraries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.libraries.list({ q: query, type, openNow });
      setLibraries(res.libraries);
      setSelected((prev) => {
        if (!prev) return null;
        return res.libraries.find((lib) => lib.id === prev.id) ?? null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load libraries');
    } finally {
      setLoading(false);
    }
  }, [query, type, openNow]);

  useEffect(() => {
    const timer = window.setTimeout(loadLibraries, 180);
    return () => window.clearTimeout(timer);
  }, [loadLibraries]);

  const handleSelect = async (library: Library) => {
    setSelected(library);
    try {
      const res = await api.libraries.get(library.id);
      setSelected(res.library);
    } catch {
      // Keep the summary object visible if detail fetch fails briefly.
    }
  };

  return (
    <main className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
      {/* Left Directory Sidebar */}
      <aside className="w-full md:w-[360px] lg:w-[390px] shrink-0 border-r hairline bg-surface flex flex-col min-h-0 order-2 md:order-1 max-h-[44vh] md:max-h-none">
        <div className="p-3 border-b hairline space-y-2.5">
          <div className="relative">
            <Search
              size={15}
              strokeWidth={1.5}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3 pointer-events-none"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search library or city"
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface border hairline-strong text-sm text-ink focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-raised overflow-x-auto">
              {['All', ...LIBRARY_TYPES].map((option) => {
                const active = type === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setType(option)}
                    className={`px-2.5 h-7 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                      active ? 'bg-surface text-ink shadow-sm' : 'text-ink-3 hover:text-ink-2'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setOpenNow((prev) => !prev)}
              className="h-8 px-2.5 rounded-lg border text-xs font-medium shrink-0 flex items-center gap-1.5 transition-colors"
              style={{
                backgroundColor: openNow ? 'var(--accent-soft)' : 'var(--raised)',
                borderColor: openNow ? 'var(--accent)' : 'var(--border)',
                color: openNow ? 'var(--accent)' : 'var(--ink-2)',
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: openNow ? 'var(--open)' : 'var(--ink-3)' }}
              />
              Open
            </button>
          </div>
        </div>

        <div className="px-4 py-2 border-b hairline flex items-center justify-between text-xs text-ink-3">
          <span>
            {loading
              ? 'Loading...'
              : `${libraries.length} ${libraries.length === 1 ? 'library' : 'libraries'}`}
          </span>
          <span className="font-mono">Asia/Manila</span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y hairline">
          {error && <p className="p-4 text-xs text-closed">{error}</p>}
          {!loading && !error && libraries.length === 0 && (
            <p className="p-6 text-center text-xs text-ink-3">No libraries match your filter.</p>
          )}
          {libraries.map((library) => (
            <LibraryCard
              key={library.id}
              library={library}
              selected={selected?.id === library.id}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </aside>

      {/* Right Full-Bleed Map Canvas */}
      <section className="flex-1 relative min-h-[340px] order-1 md:order-2 overflow-hidden">
        <LibraryMap libraries={libraries} selected={selected} onSelect={handleSelect} />
        {selected && (
          <LibraryDetailSheet
            library={selected}
            onClose={() => setSelected(null)}
            onDeleted={() => {
              setSelected(null);
              loadLibraries();
            }}
            onUpdated={async () => {
              await loadLibraries();
              const res = await api.libraries.get(selected.id);
              setSelected(res.library);
            }}
          />
        )}
      </section>
    </main>
  );
}
