import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { gsap } from 'gsap';
import {
  Search, Flame, Tag, RefreshCw, Sparkles, UtensilsCrossed,
  Heart, Grid, List, SlidersHorizontal, X
} from 'lucide-react';
import { menuService } from '../api/services';
import { MENU_ITEMS, CATEGORIES } from '../data/data';
import FoodCard from '../components/FoodCard';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all');
  const [vegOnly, setVegOnly] = useState(searchParams.get('filter') === 'veg');
  const [nonVegOnly, setNonVegOnly] = useState(false);
  const [spicyOnly, setSpicyOnly] = useState(false);
  const [discountOnly, setDiscountOnly] = useState(searchParams.get('filter') === 'offers');
  const [featuredOnly, setFeaturedOnly] = useState(searchParams.get('filter') === 'featured');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('savoria_favorites') || '[]');
    } catch {
      return [];
    }
  });
  const [maxPrice, setMaxPrice] = useState(2000);
  const [sortBy, setSortBy] = useState('default');
  const [layout, setLayout] = useState('grid');

  // Backend state
  const [backendItems, setBackendItems] = useState([]);
  const [backendCategories, setBackendCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const gridRef = useRef(null);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const [menuRes, catRes] = await Promise.all([
        menuService.getAllMenuItems().catch(() => null),
        menuService.getCategories().catch(() => null),
      ]);

      if (menuRes?.data && Array.isArray(menuRes.data) && menuRes.data.length > 0) {
        setBackendItems(menuRes.data);
      } else {
        setBackendItems(MENU_ITEMS);
      }

      if (catRes?.data && Array.isArray(catRes.data) && catRes.data.length > 0) {
        setBackendCategories(catRes.data);
      } else {
        setBackendCategories(CATEGORIES.filter((c) => c.id !== 'all').map((c) => ({
          id: c.id,
          slug: c.id,
          name: c.label,
          icon: c.icon,
        })));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const handleCategorySelect = (slug) => {
    setActiveCategory(slug);
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleFavoriteToggle = (id, isLiked) => {
    setFavoriteIds((prev) =>
      isLiked ? [...new Set([...prev, id])] : prev.filter((fid) => fid !== id)
    );
  };

  // Filter & Sort
  const filteredItems = useMemo(() => {
    let result = [...backendItems];

    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(
        (i) =>
          i.name?.toLowerCase().includes(q) ||
          i.description?.toLowerCase().includes(q) ||
          (Array.isArray(i.tags) && i.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }

    if (activeCategory !== 'all') {
      result = result.filter(
        (i) => (i.categorySlug || i.category || '').toLowerCase() === activeCategory.toLowerCase()
      );
    }

    if (vegOnly) result = result.filter((i) => (i.isVeg !== undefined ? Boolean(i.isVeg) : (i.veg !== undefined ? Boolean(i.veg) : true)));
    if (nonVegOnly) result = result.filter((i) => !(i.isVeg !== undefined ? Boolean(i.isVeg) : (i.veg !== undefined ? Boolean(i.veg) : true)));
    if (spicyOnly) result = result.filter((i) => i.isSpicy || i.spicy);
    if (discountOnly) {
      result = result.filter((i) => {
        const pct = Number(i.discountPercentage || 0);
        return i.discountActive !== false && pct > 0;
      });
    }
    if (featuredOnly) {
      result = result.filter((i) => i.isChefSpecial || i.chefSpecial || i.isBestseller || i.bestseller);
    }
    if (favoritesOnly) {
      result = result.filter((i) => favoriteIds.includes(i.id));
    }

    result = result.filter((i) => Number(i.price || 0) <= maxPrice);

    if (sortBy === 'price-low') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'rating') {
      result.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    } else if (sortBy === 'discount') {
      result.sort((a, b) => Number(b.discountPercentage || 0) - Number(a.discountPercentage || 0));
    }

    return result;
  }, [backendItems, query, activeCategory, vegOnly, nonVegOnly, spicyOnly, discountOnly, featuredOnly, favoritesOnly, favoriteIds, maxPrice, sortBy]);

  // Subtle stagger on filter update
  useEffect(() => {
    if (!gridRef.current || loading || filteredItems.length === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(
      gridRef.current.children,
      { y: 16, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.35, stagger: 0.03, ease: 'power2.out' }
    );
  }, [filteredItems.length, activeCategory, layout, loading]);

  const clearAll = () => {
    setQuery('');
    setActiveCategory('all');
    setVegOnly(false);
    setNonVegOnly(false);
    setSpicyOnly(false);
    setDiscountOnly(false);
    setFeaturedOnly(false);
    setFavoritesOnly(false);
    setMaxPrice(2000);
    setSortBy('default');
    setSearchParams({}, { replace: true });
  };

  const hasFilters =
    query || activeCategory !== 'all' || vegOnly || nonVegOnly || spicyOnly || discountOnly || featuredOnly || favoritesOnly || maxPrice < 2000;

  return (
    <div
      className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8"
      style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8 text-center space-y-3">
        <span className="badge badge-gold tracking-widest">
          Culinary Catalog
        </span>
        <h1
          className="text-4xl sm:text-5xl font-display font-bold tracking-wide"
          style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}
        >
          The <span className="text-gold-gradient">Savoria</span> Menu
        </h1>
        <p className="text-sm sm:text-base max-w-2xl mx-auto" style={{ color: 'var(--text-muted)' }}>
          Explore {backendItems.length} artisanal dishes — hover to preview in 3D, tap the eye icon to customize heat, or filter live by mood and budget.
        </p>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Search & Interactive Controls */}
        <div
          className="rounded-3xl p-4 sm:p-6 mb-8 space-y-4 border shadow-xl"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}
        >
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by dish name, spice, or ingredients..."
                className="input-dark pl-10 pr-10 py-2.5 text-sm"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-2 w-full lg:w-auto items-center">
              <button
                onClick={() => { setVegOnly(!vegOnly); if (!vegOnly) setNonVegOnly(false); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all"
                style={{
                  background: vegOnly ? 'rgba(16, 185, 129, 0.16)' : 'var(--bg-card)',
                  color: vegOnly ? '#34d399' : 'var(--text-muted)',
                  borderColor: vegOnly ? 'rgba(16, 185, 129, 0.5)' : 'var(--border-color)',
                }}
              >
                <div className="w-3.5 h-3.5 rounded-sm border-2 border-emerald-500 flex items-center justify-center bg-black/60">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                </div>
                <span>Veg</span>
              </button>

              <button
                onClick={() => { setNonVegOnly(!nonVegOnly); if (!nonVegOnly) setVegOnly(false); }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all"
                style={{
                  background: nonVegOnly ? 'rgba(244, 63, 94, 0.16)' : 'var(--bg-card)',
                  color: nonVegOnly ? '#fb7185' : 'var(--text-muted)',
                  borderColor: nonVegOnly ? 'rgba(244, 63, 94, 0.5)' : 'var(--border-color)',
                }}
              >
                <div className="w-3.5 h-3.5 rounded-sm border-2 border-rose-500 flex items-center justify-center bg-black/60">
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                </div>
                <span>Non-Veg</span>
              </button>

              <button
                onClick={() => setDiscountOnly(!discountOnly)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all"
                style={{
                  background: discountOnly ? 'rgba(244, 63, 94, 0.16)' : 'var(--bg-card)',
                  color: discountOnly ? '#fb7185' : 'var(--text-muted)',
                  borderColor: discountOnly ? 'rgba(244, 63, 94, 0.45)' : 'var(--border-color)',
                }}
              >
                <Tag size={13} /> On Offer
              </button>

              <button
                onClick={() => setFeaturedOnly(!featuredOnly)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all"
                style={{
                  background: featuredOnly ? 'var(--glass-accent-bg)' : 'var(--bg-card)',
                  color: featuredOnly ? 'var(--accent-secondary)' : 'var(--text-muted)',
                  borderColor: featuredOnly ? 'var(--glass-accent-border)' : 'var(--border-color)',
                }}
              >
                <Sparkles size={13} /> Chef's Picks
              </button>

              <button
                onClick={() => setSpicyOnly(!spicyOnly)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all"
                style={{
                  background: spicyOnly ? 'rgba(255, 107, 53, 0.18)' : 'var(--bg-card)',
                  color: spicyOnly ? 'var(--accent-primary)' : 'var(--text-muted)',
                  borderColor: spicyOnly ? 'var(--accent-primary)' : 'var(--border-color)',
                }}
              >
                <Flame size={13} /> Spicy
              </button>

              <button
                onClick={() => setFavoritesOnly(!favoritesOnly)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all"
                style={{
                  background: favoritesOnly ? 'rgba(244, 63, 94, 0.18)' : 'var(--bg-card)',
                  color: favoritesOnly ? '#fb7185' : 'var(--text-muted)',
                  borderColor: favoritesOnly ? 'rgba(244, 63, 94, 0.5)' : 'var(--border-color)',
                }}
              >
                <Heart size={13} className={favoritesOnly ? 'fill-current' : ''} /> Saved ({favoriteIds.length})
              </button>

              {/* Sorting */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl px-3 py-1.5 text-xs border outline-none cursor-pointer"
                style={{
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="default">Sort: Recommended</option>
                <option value="discount">Highest Discount</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>

              {/* Layout Switcher */}
              <div
                className="hidden sm:flex rounded-xl overflow-hidden border"
                style={{ borderColor: 'var(--border-color)', background: 'var(--bg-card)' }}
              >
                <button
                  onClick={() => setLayout('grid')}
                  className="p-2 transition-colors"
                  style={{
                    background: layout === 'grid' ? 'var(--glass-accent-bg)' : 'transparent',
                    color: layout === 'grid' ? 'var(--accent-primary)' : 'var(--text-muted)',
                  }}
                  aria-label="Grid layout"
                >
                  <Grid size={14} />
                </button>
                <button
                  onClick={() => setLayout('list')}
                  className="p-2 transition-colors"
                  style={{
                    background: layout === 'list' ? 'var(--glass-accent-bg)' : 'transparent',
                    color: layout === 'list' ? 'var(--accent-primary)' : 'var(--text-muted)',
                  }}
                  aria-label="List layout"
                >
                  <List size={14} />
                </button>
              </div>

              <button
                onClick={fetchMenu}
                className="p-2 rounded-xl border transition-all hover:scale-105"
                style={{
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--accent-primary)',
                }}
                title="Refresh Menu"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Interactive Budget Slider + Clear Row */}
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <SlidersHorizontal size={14} style={{ color: 'var(--accent-primary)' }} />
              <span className="text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                Max Price: <strong className="font-mono" style={{ color: 'var(--accent-secondary)' }}>₹{maxPrice}</strong>
              </span>
              <input
                type="range"
                min={200}
                max={2000}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full cursor-pointer"
                style={{ accentColor: 'var(--accent-primary)' }}
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Showing <strong style={{ color: 'var(--text-primary)' }}>{filteredItems.length}</strong> dishes
              </span>
              {hasFilters && (
                <button
                  onClick={clearAll}
                  className="text-xs font-semibold px-3 py-1 rounded-full border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 transition-colors flex items-center gap-1"
                >
                  <X size={12} /> Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Categories Bar */}
          <div className="flex gap-2 overflow-x-auto pt-2 pb-1 scrollbar-none border-t" style={{ borderColor: 'var(--border-color)' }}>
            <button
              onClick={() => handleCategorySelect('all')}
              className="px-4 py-2 rounded-xl text-xs font-semibold tracking-wide whitespace-nowrap transition-all flex items-center gap-1.5"
              style={{
                background: activeCategory === 'all' ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' : 'var(--bg-card)',
                color: activeCategory === 'all' ? 'var(--btn-text)' : 'var(--text-muted)',
              }}
            >
              <UtensilsCrossed size={12} />
              <span>All Menu ({backendItems.length})</span>
            </button>
            {backendCategories.map((c) => {
              const slug = c.slug || c.id;
              const isSelected = activeCategory === slug;
              return (
                <button
                  key={c.id || slug}
                  onClick={() => handleCategorySelect(slug)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold tracking-wide whitespace-nowrap transition-all"
                  style={{
                    background: isSelected ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' : 'var(--bg-card)',
                    color: isSelected ? 'var(--btn-text)' : 'var(--text-muted)',
                  }}
                >
                  {c.icon || ''} {c.name || c.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Food Items Grid */}
        {loading ? (
          <div className="py-24 text-center" style={{ color: 'var(--accent-primary)' }}>
            <RefreshCw size={32} className="animate-spin mx-auto mb-3" />
            <p className="text-sm font-medium">Loading culinary catalog...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div
            className="border rounded-3xl py-20 text-center"
            style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
          >
            <Search size={40} className="mx-auto mb-3 opacity-40" />
            <h3 className="text-lg font-serif mb-1" style={{ color: 'var(--text-primary)' }}>
              No Matching Dishes Found
            </h3>
            <p className="text-xs mb-5">Try adjusting your search keywords, price slider, or category filters.</p>
            <button onClick={clearAll} className="btn-outline text-xs py-2 px-5">
              Clear All Filters
            </button>
          </div>
        ) : (
          <div
            ref={gridRef}
            className={
              layout === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                : 'grid grid-cols-1 md:grid-cols-2 gap-4'
            }
          >
            {filteredItems.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                layout={layout}
                onFavoriteToggle={handleFavoriteToggle}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
