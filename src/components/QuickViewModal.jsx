import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { X, Star, Clock, Flame, Plus, Minus, ShoppingCart, Users, Sparkles, ArrowRight } from 'lucide-react';
import { VegBadge } from './FoodCard';
import { useCart } from '../contexts/CartContext';
import { getImageUrl, DEFAULT_FOOD_IMAGE } from '../utils/imageUrl';
import toast from 'react-hot-toast';

export default function QuickViewModal({ item, open, onClose }) {
  const modalRef = useRef(null);
  const [quantity, setQuantity] = useState(1);
  const [spiceLevel, setSpiceLevel] = useState('Medium');
  const { addItem } = useCart();

  useEffect(() => {
    if (open) {
      setQuantity(1);
      setSpiceLevel('Medium');
    }
  }, [open, item?.id]);

  useEffect(() => {
    if (!open || !modalRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        modalRef.current,
        { y: 30, scale: 0.94, autoAlpha: 0 },
        { y: 0, scale: 1, autoAlpha: 1, duration: 0.35, ease: 'power3.out' }
      );
    });
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      ctx.revert();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || !item) return null;

  const displayImage = getImageUrl(item.imageUrl || item.image || item.img);
  const isItemVeg = item.isVeg !== undefined ? Boolean(item.isVeg) : (item.veg !== undefined ? Boolean(item.veg) : true);
  const originalPrice = Number(item.originalPrice || item.price || 0);
  const discountPct = Number(item.discountPercentage || 0);
  const hasDiscount = item.discountActive !== false && discountPct > 0 && originalPrice > 0;
  const sellingPrice = hasDiscount && item.price !== undefined
    ? Number(item.price)
    : (hasDiscount ? originalPrice - (originalPrice * discountPct) / 100 : originalPrice);
  const servingQuantity = item.servingInfo?.trim() || 'Serves 1-2';

  const handleAdd = () => {
    addItem({
      cartId: `${item.id}-${spiceLevel}`,
      id: item.id,
      name: item.name,
      price: sellingPrice,
      originalPrice,
      discountPercentage: hasDiscount ? discountPct : 0,
      image: displayImage,
      isVeg: isItemVeg,
      servingInfo: servingQuantity,
      spiceLevel,
      selectedOptions: `Spice: ${spiceLevel}`,
      quantity,
    });
    toast.success(`${quantity}× ${item.name} (${spiceLevel}) added!`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[960] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-2xl w-full rounded-3xl overflow-hidden border shadow-2xl grid grid-cols-1 md:grid-cols-2"
        style={{
          background: 'var(--bg-card)',
          borderColor: 'var(--glass-accent-border)',
        }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full glass hover:scale-110 transition-transform"
          aria-label="Close quick view"
        >
          <X size={16} />
        </button>

        {/* Image side */}
        <div className="relative h-64 md:h-full min-h-[260px] overflow-hidden">
          <img
            src={displayImage}
            alt={item.name}
            onError={(e) => { e.target.src = DEFAULT_FOOD_IMAGE; }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <VegBadge isVeg={isItemVeg} />
            {item.isChefSpecial && (
              <span className="badge badge-gold text-[10px] flex items-center gap-1">
                <Sparkles size={10} /> Chef Special
              </span>
            )}
          </div>
          <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full glass-gold text-xs font-semibold">
            <Star size={12} className="fill-current" style={{ color: 'var(--accent-secondary)' }} />
            <span>{item.rating || 4.8}</span>
            <span style={{ color: 'var(--text-muted)' }}>({item.reviews || item.reviewCount || 45})</span>
          </div>
        </div>

        {/* Interactive Customizer side */}
        <div className="p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center gap-2 text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold" style={{ background: 'var(--bg-secondary)', color: 'var(--accent-secondary)' }}>
                <Users size={11} /> {servingQuantity}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock size={11} /> {item.cookTime || '25 min'}
              </span>
            </div>

            <h3 className="font-display font-bold text-2xl mb-2" style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}>
              {item.name}
            </h3>
            <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--text-muted)' }}>
              {item.description}
            </p>

            {/* Interactive Spice Level Selector */}
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold mb-2 flex items-center gap-1" style={{ color: 'var(--accent-primary)' }}>
                <Flame size={12} /> Customize Heat Level
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {['Mild', 'Medium', 'Hot', 'Fiery'].map((lvl) => {
                  const selected = spiceLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSpiceLevel(lvl)}
                      className="py-1.5 rounded-lg text-[11px] font-semibold transition-all border"
                      style={{
                        background: selected ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                        color: selected ? 'var(--btn-text)' : 'var(--text-muted)',
                        borderColor: selected ? 'var(--accent-primary)' : 'var(--border-color)',
                      }}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono" style={{ color: 'var(--accent-secondary)' }}>
                    ₹{(sellingPrice * quantity).toFixed(0)}
                  </span>
                  {hasDiscount && (
                    <span className="text-xs line-through font-mono" style={{ color: 'var(--text-muted)' }}>
                      ₹{(originalPrice * quantity).toFixed(0)}
                    </span>
                  )}
                </div>
                <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>₹{sellingPrice.toFixed(0)} per serving</p>
              </div>

              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="qty-btn">
                  <Minus size={12} />
                </button>
                <span className="w-6 text-center text-sm font-bold">{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => q + 1)} className="qty-btn">
                  <Plus size={12} />
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={handleAdd} className="btn-primary flex-1 text-xs py-3">
                <ShoppingCart size={14} /> Add to Cart
              </button>
              <Link
                to={`/menu/${item.id}`}
                onClick={onClose}
                className="btn-outline px-4 py-3 text-xs"
                title="View full dish details"
              >
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
