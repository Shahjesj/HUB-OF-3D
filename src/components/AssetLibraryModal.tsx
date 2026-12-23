import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Search, X, Grid, Star, Sparkles, ChevronDown } from 'lucide-react';
import { ICON_LIBRARY, BrandIconDef, renderIconToSvgString, getBrandSvgDataUri } from '../lib/icons';

interface AssetLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAsset: (asset: {
    name: string;
    svgString: string;
    color?: string;
    dataUri?: string;
    icon?: React.ComponentType<any>;
  }) => void;
}

const PAGE_SIZE = 80;

const CATEGORY_MAP: Record<string, string[]> = {
  'All': [],
  'AI & LLMs': ['AI'],
  'Tech Giants': ['Technology'],
  'Developer': ['Developer'],
  'Social': ['Social'],
  'Gaming': ['Gaming'],
  'Automotive': ['Automotive'],
  'Finance & Crypto': ['Finance'],
  'Design & 3D': ['Design'],
  'Entertainment': ['Entertainment'],
  'Productivity': ['Productivity'],
  'Lifestyle': ['Lifestyle', 'Commerce'],
  'Other Brands': ['Brands'],
};

export const AssetLibraryModal: React.FC<AssetLibraryModalProps> = ({
  isOpen,
  onClose,
  onSelectAsset,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('animera_fav_icons') || '[]');
    } catch {
      return [];
    }
  });

  // Reset pagination when search or category changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [search, selectedCategory]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = favorites.includes(id)
      ? favorites.filter((f) => f !== id)
      : [...favorites, id];
    setFavorites(updated);
    try {
      localStorage.setItem('animera_fav_icons', JSON.stringify(updated));
    } catch {}
  };

  const categories = useMemo(() => {
    const list = Object.keys(CATEGORY_MAP);
    if (favorites.length > 0) {
      return ['All', '⭐ Favorites', ...list.filter((c) => c !== 'All')];
    }
    return list;
  }, [favorites.length]);

  const filteredIcons = useMemo(() => {
    const q = search.toLowerCase().trim();

    return ICON_LIBRARY.map((item) => {
      // Category filter check
      let matchesCategory = true;
      if (selectedCategory === '⭐ Favorites') {
        matchesCategory = favorites.includes(item.id);
      } else if (selectedCategory !== 'All') {
        const targetRawCategories = CATEGORY_MAP[selectedCategory] || [];
        matchesCategory = targetRawCategories.includes(item.category);
      }

      if (!matchesCategory) return null;

      if (!q) {
        // When no search query, prioritize Tier-1 curated icons, then alphabetical
        const isTier1 = !item.id.startsWith('si-');
        const score = isTier1 ? 100 : 10;
        return { item, score };
      }

      const nameLower = item.name.toLowerCase();
      const rawId = item.id.replace(/^si-/, '').toLowerCase();
      const inAliases = item.aliases.some((a) => a.toLowerCase().includes(q));
      const inTags = item.tags.some((t) => t.toLowerCase().includes(q));
      const inName = nameLower.includes(q);

      if (!inName && !inAliases && !inTags && !rawId.includes(q)) {
        return null;
      }

      let score = 0;
      const isTier1 = !item.id.startsWith('si-');
      if (isTier1) score += 40;

      if (nameLower === q || rawId === q) {
        score += 100;
      } else if (nameLower.startsWith(q) || rawId.startsWith(q)) {
        score += 70;
      } else if (item.aliases.some((a) => a.toLowerCase() === q)) {
        score += 65;
      } else if (item.aliases.some((a) => a.toLowerCase().startsWith(q))) {
        score += 45;
      } else if (inName) {
        score += 30;
      } else if (inAliases) {
        score += 20;
      } else if (inTags) {
        score += 10;
      }

      return { item, score };
    })
      .filter((entry): entry is { item: BrandIconDef; score: number } => entry !== null)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.item.name.localeCompare(b.item.name);
      })
      .map((entry) => entry.item);
  }, [search, selectedCategory, favorites]);

  // Infinite scroll loader
  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 300) {
      setVisibleCount((prev) => {
        if (prev < filteredIcons.length) {
          return Math.min(prev + PAGE_SIZE, filteredIcons.length);
        }
        return prev;
      });
    }
  }, [filteredIcons.length]);

  const visibleIcons = useMemo(() => {
    return filteredIcons.slice(0, visibleCount);
  }, [filteredIcons, visibleCount]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[140] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-5xl h-[90vh] max-h-[900px] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Grid size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">Brand &amp; Vector Logo Catalog</h2>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 font-mono border border-indigo-500/25">
                  {ICON_LIBRARY.length.toLocaleString()} Brands
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Complete Simple Icons library + Tier 1 global brands with authentic SVG geometry and dynamic motion
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search & Categories */}
        <div className="p-4 border-b border-slate-800 space-y-3 bg-slate-950/40">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 text-slate-500" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 3,450+ logos by brand name, framework, or alias (e.g., chatgpt, claude, docker, apple, nike, supabase, blender)..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-9 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              autoFocus
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 p-0.5"
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-800">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-400/40'
                    : 'bg-slate-950 border border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid List */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-4 sm:p-5"
        >
          {filteredIcons.length === 0 ? (
            <div className="text-center py-20 text-xs text-slate-500">
              <Sparkles className="mx-auto mb-3 text-slate-600" size={28} />
              No matching logos found for &ldquo;{search}&rdquo;.
              <div className="mt-1 text-slate-600">Try another brand name or browse categories above.</div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                {visibleIcons.map((item) => {
                  const IconComp = item.icon;
                  const isFav = favorites.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        const svgString = renderIconToSvgString(IconComp, item.color || '#ffffff', 240);
                        const dataUri = getBrandSvgDataUri(IconComp, item.color || '#ffffff', 240);
                        onSelectAsset({
                          name: item.name,
                          svgString,
                          color: item.color,
                          dataUri,
                          icon: IconComp,
                        });
                        onClose();
                      }}
                      className="relative group rounded-2xl border border-slate-800 bg-slate-950/60 hover:bg-slate-850 hover:border-indigo-500/50 p-4 flex flex-col items-center justify-center cursor-pointer transition-all duration-150 hover:shadow-lg hover:shadow-indigo-500/5"
                    >
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite(item.id, e)}
                        className="absolute top-2.5 right-2.5 text-slate-600 hover:text-amber-400 transition"
                        title={isFav ? 'Remove favorite' : 'Add favorite'}
                      >
                        <Star size={13} className={isFav ? 'text-amber-400 fill-amber-400' : ''} />
                      </button>

                      <div className="w-12 h-12 flex items-center justify-center text-3xl mb-2.5 text-slate-200 group-hover:scale-110 transition-transform">
                        <IconComp size={32} color={item.color || '#ffffff'} />
                      </div>

                      <div className="text-center w-full min-w-0">
                        <div className="text-xs font-semibold text-slate-200 truncate group-hover:text-indigo-300">
                          {item.name}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 truncate">{item.category}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {visibleCount < filteredIcons.length && (
                <div className="mt-6 flex justify-center pb-2">
                  <button
                    onClick={() => setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filteredIcons.length))}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/40 text-xs font-medium text-slate-300 hover:text-white transition"
                  >
                    <span>Load More ({filteredIcons.length - visibleCount} remaining)</span>
                    <ChevronDown size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer info */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950 text-[11px] text-slate-400 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>
              Showing {Math.min(visibleCount, filteredIcons.length).toLocaleString()} of {filteredIcons.length.toLocaleString()} logos
            </span>
            <span className="text-slate-600">&middot;</span>
            <span className="text-slate-500">{ICON_LIBRARY.length.toLocaleString()} total brands in studio</span>
          </div>
          <span className="text-slate-400 hidden sm:inline">Click any logo to insert &amp; animate</span>
        </div>
      </div>
    </div>
  );
};
