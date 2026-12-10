import { Link } from 'react-router-dom';
import { Star, Clock, Flame, Plus, Heart, Tag, Sparkles, ShoppingCart, Users, Eye } from 'lucide-react';
import { useState, useRef } from 'react';
import { useCart } from '../contexts/CartContext';
import { getImageUrl, DEFAULT_FOOD_IMAGE } from '../utils/imageUrl';
import QuickViewModal from './QuickViewModal';
import toast from 'react-hot-toast';

export function VegIndicator({ isVeg }) {
  const isVegetarian = Boolean(isVeg);
  return (
    <div
      className={`w-3.5 h-3.5 rounded-sm border-2 flex items-center justify-center flex-shrink-0 bg-black/70 ${
        isVegetarian ? 'border-emerald-500' : 'border-red-500'
      }`}
      title={isVegetarian ? 'Vegetarian' : 'Non-Vegetarian'}
    >
      <div className={`w-1.5 h-1.5 rounded-full ${isVegetarian ? 'bg-emerald-500' : 'bg-red-500'}`} />
    </div>
  );
}

export function VegBadge({ isVeg, veg, showText = true, className = '' }) {
  const isVegetarian = isVeg !== undefined ? Boolean(isVeg) : (veg !== undefined ? Boolean(veg) : true);
  return (
    <div
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold tracking-wider backdrop-blur-md shadow-sm select-none ${
        isVegetarian
          ? 'border-emerald-500/50 bg-emerald-950/80 text-emerald-400 ring-1 ring-emerald-500/20'
          : 'border-red-500/50 bg-red-950/80 text-red-400 ring-1 ring-red-500/20'
      } ${className}`}
      title={isVegetarian ? 'Vegetarian Dish' : 'Non-Vegetarian Dish'}
    >
      <VegIndicator isVeg={isVegetarian} />
      {showText && <span>{isVegetarian ? 'VEG' : 'NON-VEG'}</span>}
    </div>
  );
}

const getStoredFavorites = () => {
  try {
    return JSON.parse(localStorage.getItem('savoria_favorites') || '[]');
  } catch {
    return [];
  }
};

export default function FoodCard({ item, layout = 'grid', onFavoriteToggle }) {
  const [liked, setLiked] = useState(() => getStoredFavorites().includes(item.id));
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const cardRef = useRef(null);
  const { addItem } = useCart();

  // Consistent image URL resolution across client and owner uploads
  const displayImage = getImageUrl(item.imageUrl || item.image || item.img);

  // Robust veg classification checking both isVeg and veg
  const isItemVeg = item.isVeg !== undefined ? Boolean(item.isVeg) : (item.veg !== undefined ? Boolean(item.veg) : true);

  // Real-world dynamic discount computation
  const originalPrice = Number(item.originalPrice || item.price || 0);
  const discountPct = Number(item.discountPercentage || 0);
  const hasDiscount = item.discountActive !== false && discountPct > 0 && originalPrice > 0;
  const sellingPrice = hasDiscount && item.price !== undefined
    ? Number(item.price)
    : (hasDiscount ? originalPrice - (originalPrice * discountPct) / 100 : originalPrice);

  const servingQuantity = item.servingInfo?.trim() || 'Serves 1-2';

  const handleMouseMove = (e) => {
    if (!cardRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 8,
      ry: (px - 0.5) * 10,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      cartId: `${item.id}-quick`,
      id: item.id,
      name: item.name,
      price: sellingPrice,
      originalPrice,
      discountPercentage: hasDiscount ? discountPct : 0,
      image: displayImage,
      isVeg: isItemVeg,
      servingInfo: servingQuantity,
      quantity: 1,
    });
    toast.custom((t) => (
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-2xl glass-gold shadow-xl transition-all ${
          t.visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
      >
        <ShoppingCart size={18} style={{ color: 'var(--accent-primary)' }} />
        <div className="text-left">
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{item.name} added!</p>
          <p className="text-xs font-mono" style={{ color: 'var(--accent-secondary)' }}>
            ₹{sellingPrice.toFixed(0)}{' '}
            {hasDiscount && <span className="line-through opacity-60">₹{originalPrice.toFixed(0)}</span>}
          </p>
        </div>
      </div>
    ), { duration: 2000 });
  };

  const handleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const current = getStoredFavorites();
    const nextLiked = !liked;
    const updated = nextLiked
      ? [...new Set([...current, item.id])]
      : current.filter((favId) => favId !== item.id);
    localStorage.setItem('savoria_favorites', JSON.stringify(updated));
    setLiked(nextLiked);
    onFavoriteToggle?.(item.id, nextLiked);
    toast(nextLiked ? `Saved ${item.name} to favorites` : `Removed ${item.name} from favorites`, {
      icon: nextLiked ? '❤️' : '🤍',
      duration: 1500,
    });
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewOpen(true);
  };

  if (layout === 'list') {
    return (
      <>
        <Link to={`/menu/${item.id}`} className="block">
          <div className="flex gap-4 p-4 card-dark interactive-card group cursor-pointer transition-all">
            <div className="relative w-28 h-28 flex-shrink-0 rounded-xl overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
              <img
                src={displayImage}
                alt={item.name}
                loading="lazy"
                onError={(e) => { e.target.src = DEFAULT_FOOD_IMAGE; }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              {hasDiscount && (
                <span className="absolute top-1 left-1 bg-rose-600/95 text-white font-bold text-[0.65rem] px-1.5 py-0.5 rounded shadow">
                  {discountPct}% OFF
                </span>
              )}
              {item.isBestseller && !hasDiscount && (
                <span className="absolute top-1 left-1 badge badge-gold text-[0.6rem] px-1.5 py-0.5">Hot</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <VegBadge isVeg={isItemVeg} />
                    <span
                      className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border"
                      style={{
                        background: 'var(--bg-secondary)',
                        borderColor: 'var(--border-color)',
                        color: 'var(--accent-secondary)',
                      }}
                    >
                      <Users size={11} style={{ color: 'var(--accent-primary)' }} />
                      <span>{servingQuantity}</span>
                    </span>
                    {item.isChefSpecial && (
                      <span className="inline-flex items-center gap-1 text-xs font-serif" style={{ color: 'var(--accent-primary)' }}>
                        <Sparkles size={11} /> Chef's Special
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold transition-colors leading-tight" style={{ color: 'var(--text-primary)' }}>
                    {item.name}
                  </h3>
                  <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--text-muted)' }}>{item.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-lg font-mono" style={{ color: 'var(--accent-secondary)' }}>
                    ₹{sellingPrice.toFixed(0)}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs line-through font-mono" style={{ color: 'var(--text-muted)' }}>
                      ₹{originalPrice.toFixed(0)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleQuickView}
                    className="p-2 rounded-xl glass hover:scale-110 transition-transform"
                    style={{ color: 'var(--text-secondary)' }}
                    title="Quick customize"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    onClick={handleQuickAdd}
                    className="p-2 rounded-xl glass-gold hover:scale-110 transition-transform"
                    style={{ color: 'var(--accent-primary)' }}
                    title="Add to order"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Link>
        <QuickViewModal item={item} open={quickViewOpen} onClose={() => setQuickViewOpen(false)} />
      </>
    );
  }

  return (
    <>
      <Link to={`/menu/${item.id}`} className="block h-full">
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="card-dark interactive-card group cursor-pointer h-full flex flex-col relative"
          style={{
            transform: tilt.active
              ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-5px)`
              : undefined,
            transition: tilt.active ? 'transform 0.1s ease-out, border-color 0.3s ease, box-shadow 0.3s ease' : undefined,
          }}
        >
          {/* Dynamic interactive spotlight overlay */}
          <div
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 1 : 0,
              background: `radial-gradient(320px circle at ${tilt.gx}% ${tilt.gy}%, var(--glass-accent-bg), transparent 70%)`,
            }}
          />

          {/* Image wrapper */}
          <div className="relative overflow-hidden rounded-t-[calc(1.25rem-1px)] flex-shrink-0" style={{ background: 'var(--bg-secondary)' }}>
            <img
              src={displayImage}
              alt={item.name}
              loading="lazy"
              onError={(e) => { e.target.src = DEFAULT_FOOD_IMAGE; }}
              className="food-img h-52 w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

            {/* Badges top-left */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start z-20">
              <div className="flex items-center gap-1.5">
                <VegBadge isVeg={isItemVeg} />
                {item.isSpicy && (
                  <span className="bg-orange-950/85 text-orange-300 border border-orange-500/40 text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                    <Flame size={11} /> Spicy
                  </span>
                )}
              </div>
              {hasDiscount && (
                <span className="bg-rose-600/95 text-white font-black tracking-wide text-[0.65rem] px-2 py-0.5 rounded-full shadow-lg flex items-center gap-1 border border-rose-400/40 animate-pulse">
                  <Tag size={10} /> {discountPct}% OFF
                </span>
              )}
            </div>

            {/* Badges top-right */}
            <div className="absolute top-3 right-3 flex flex-col gap-1.5 items-end z-20">
              <button
                onClick={handleLike}
                className="p-2 rounded-full bg-black/50 backdrop-blur-md border border-white/15 transition-all hover:scale-115 active:scale-95"
                title={liked ? 'Remove from favorites' : 'Save to favorites'}
                aria-label="Toggle favorite"
              >
                <Heart
                  size={14}
                  className={liked ? 'fill-rose-500 text-rose-500' : 'text-white/80'}
                />
              </button>
              {item.isBestseller && (
                <span className="badge badge-gold text-[0.6rem] shadow">Bestseller</span>
              )}
              {item.isChefSpecial && (
                <span className="badge badge-gold text-[0.6rem] shadow flex items-center gap-1">
                  <Sparkles size={9} /> Chef's Special
                </span>
              )}
            </div>

            {/* Rating */}
            <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-black/60 backdrop-blur-md border border-white/15 rounded-full px-2.5 py-1 z-20">
              <Star size={11} className="fill-current" style={{ color: 'var(--accent-secondary)' }} />
              <span className="text-xs font-semibold text-white">{item.rating || 4.8}</span>
              <span className="text-[0.65rem] text-white/65">({item.reviews || item.reviewCount || 45})</span>
            </div>

            {/* Floating Quick View + Quick Add */}
            <div className="absolute bottom-3 right-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-200 z-20">
              <button
                onClick={handleQuickView}
                className="p-2.5 rounded-full bg-black/70 backdrop-blur-md text-white border border-white/20 shadow-xl hover:scale-110 transition-transform"
                title="Quick view & customize"
                aria-label="Quick view dish"
              >
                <Eye size={15} />
              </button>
              <button
                onClick={handleQuickAdd}
                className="p-2.5 rounded-full shadow-xl hover:scale-110 transition-transform"
                style={{
                  background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                  color: 'var(--btn-text)',
                }}
                title="Quick add to cart"
                aria-label="Quick add to cart"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-4 flex flex-col flex-1 justify-between relative z-20">
            <div>
              <h3
                className="font-semibold transition-colors leading-tight mb-1 group-hover:text-[var(--accent-primary)]"
                style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.95rem', color: 'var(--text-primary)' }}
              >
                {item.name}
              </h3>
              <p className="text-xs line-clamp-2 mb-3" style={{ color: 'var(--text-muted)' }}>
                {item.description}
              </p>

              {/* Serving Quantity / Portion, Cook time & tags */}
              <div className="flex flex-wrap items-center gap-2 text-xs mb-3" style={{ color: 'var(--text-muted)' }}>
                <span
                  className="flex items-center gap-1 font-semibold px-2 py-0.5 rounded-md border"
                  style={{
                    background: 'var(--bg-secondary)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--accent-secondary)',
                  }}
                >
                  <Users size={11} style={{ color: 'var(--accent-primary)' }} />
                  <span>{servingQuantity}</span>
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={11} /> {item.cookTime || '20 min'}
                </span>
                {item.calories && (
                  <>
                    <span>·</span>
                    <span>{item.calories} kcal</span>
                  </>
                )}
              </div>
            </div>

            {/* Price row */}
            <div className="flex items-center justify-between pt-2.5 border-t" style={{ borderColor: 'var(--border-color)' }}>
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-lg font-mono" style={{ color: 'var(--accent-secondary)' }}>
                    ₹{sellingPrice.toFixed(0)}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs line-through font-mono" style={{ color: 'var(--text-muted)' }}>
                      ₹{originalPrice.toFixed(0)}
                    </span>
                  )}
                </div>
                {hasDiscount && (
                  <p className="text-[10px] text-emerald-400 font-medium">
                    Save ₹{(originalPrice - sellingPrice).toFixed(0)}
                  </p>
                )}
              </div>

              <button
                onClick={handleQuickAdd}
                className="btn-primary text-xs py-2 px-3.5 gap-1.5 flex items-center shadow"
              >
                <Plus size={13} /> Add
              </button>
            </div>
          </div>
        </div>
      </Link>

      <QuickViewModal item={item} open={quickViewOpen} onClose={() => setQuickViewOpen(false)} />
    </>
  );
}
