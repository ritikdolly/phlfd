import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight, Play, Star, ChevronDown, ChevronLeft, ChevronRight, Award,
  UtensilsCrossed, Sparkles, Wine, ShieldCheck, Flame, Leaf, Shuffle, Plus
} from 'lucide-react';
import { MARQUEE_ITEMS, OFFERS, AWARDS, STORY_CHAPTERS, MENU_ITEMS } from '../data/data';
import { menuService } from '../api/services';
import { useCart } from '../contexts/CartContext';
import { getImageUrl, DEFAULT_FOOD_IMAGE } from '../utils/imageUrl';
import FoodCard from '../components/FoodCard';
import toast from 'react-hot-toast';

gsap.registerPlugin(ScrollTrigger);

const HERO_WORDS = ['Soul', 'Fire', 'Craft', 'Heritage'];

const CRAVING_MOODS = [
  { id: 'all', label: 'Everything', icon: '✨' },
  { id: 'starters', label: 'Smoky Tandoor', icon: '🔥' },
  { id: 'mains', label: 'Rich Curries', icon: '🍛' },
  { id: 'rice', label: 'Royal Biryanis', icon: '👑' },
  { id: 'desserts', label: 'Sweet Finale', icon: '🍯' },
];

// Marquee component
function Marquee({ items, direction = 1, speed = 30 }) {
  const trackRef = useRef(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      const el = trackRef.current;
      if (!el) return;
      const clone = el.cloneNode(true);
      el.parentNode.appendChild(clone);
      gsap.to([el, clone], {
        xPercent: direction * -100,
        repeat: -1,
        duration: (items.length * speed) / 10,
        ease: 'none',
      });
    });
    return () => ctx.revert();
  }, [items, direction, speed]);

  return (
    <div className="overflow-hidden whitespace-nowrap py-4">
      <div ref={trackRef} className="inline-flex gap-8">
        {items.map((item, i) => (
          <span
            key={i}
            className="text-sm font-medium tracking-widest uppercase flex items-center gap-2"
            style={{ color: 'var(--text-muted)' }}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

// Section reveal hook
function useSectionReveal(ref) {
  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      const elements = ref.current.querySelectorAll('[data-reveal]');
      elements.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 45, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
    }, ref);
    return () => ctx.revert();
  }, [ref]);
}

export default function HomePage() {
  const heroRef = useRef(null);
  const featuredRef = useRef(null);
  const matcherRef = useRef(null);
  const storyRef = useRef(null);
  const diningExpRef = useRef(null);
  const offersRef = useRef(null);
  const wordRef = useRef(null);
  const showcaseRef = useRef(null);

  const { addItem } = useCart();

  const [allDishes, setAllDishes] = useState([]);
  const [featuredDishes, setFeaturedDishes] = useState([]);
  const [bestsellerDishes, setBestsellerDishes] = useState([]);
  const [loadingDishes, setLoadingDishes] = useState(true);

  // Interactive Hero Word Roller
  const [wordIdx, setWordIdx] = useState(0);
  // Interactive Hero Dish Carousel
  const [heroDishIdx, setHeroDishIdx] = useState(0);
  // Interactive Craving Matcher states
  const [cravingMood, setCravingMood] = useState('all');
  const [dietFilter, setDietFilter] = useState('all'); // 'all' | 'veg' | 'nonveg'
  const [heatFilter, setHeatFilter] = useState('all'); // 'all' | 'mild' | 'spicy'
  const [surpriseDish, setSurpriseDish] = useState(null);

  // Fetch menu data from Spring Boot REST APIs with resilient fallback to MENU_ITEMS
  useEffect(() => {
    const fetchHomeMenu = async () => {
      try {
        setLoadingDishes(true);
        const [featuredRes, allRes] = await Promise.all([
          menuService.getFeaturedItems().catch(() => null),
          menuService.getAllMenuItems().catch(() => null),
        ]);

        const normalize = (arr) =>
          (arr || []).map((item) => ({
            ...item,
            category: item.categorySlug || item.category || 'mains',
            isVeg: item.isVeg !== undefined ? item.isVeg : item.veg !== undefined ? item.veg : true,
            isSpicy: item.isSpicy !== undefined ? item.isSpicy : Boolean(item.spicy),
            isBestseller: item.isBestseller !== undefined ? item.isBestseller : Boolean(item.bestseller),
            isChefSpecial: item.isChefSpecial !== undefined ? item.isChefSpecial : Boolean(item.chefSpecial),
          }));

        const rawAll = allRes?.data?.length ? normalize(allRes.data) : MENU_ITEMS;
        const rawFeatured = featuredRes?.data?.length
          ? normalize(featuredRes.data)
          : rawAll.filter((d) => d.isChefSpecial || d.isBestseller).slice(0, 6);

        setAllDishes(rawAll);
        setFeaturedDishes(rawFeatured.length > 0 ? rawFeatured : rawAll.slice(0, 6));
        setBestsellerDishes(rawAll.filter((item) => item.isBestseller).slice(0, 6));
      } catch {
        setAllDishes(MENU_ITEMS);
        setFeaturedDishes(MENU_ITEMS.slice(0, 6));
        setBestsellerDishes(MENU_ITEMS.filter((i) => i.isBestseller).slice(0, 6));
      } finally {
        setLoadingDishes(false);
      }
    };

    fetchHomeMenu();
  }, []);

  // Rolling hero word cycle
  useEffect(() => {
    const timer = setInterval(() => {
      setWordIdx((prev) => (prev + 1) % HERO_WORDS.length);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!wordRef.current) return;
    gsap.fromTo(
      wordRef.current,
      { yPercent: 60, autoAlpha: 0, rotateX: -35 },
      { yPercent: 0, autoAlpha: 1, rotateX: 0, duration: 0.55, ease: 'power3.out' }
    );
  }, [wordIdx]);

  // Showcase card transition when cycling hero dishes
  useEffect(() => {
    if (!showcaseRef.current) return;
    gsap.fromTo(
      showcaseRef.current,
      { scale: 0.94, autoAlpha: 0.4 },
      { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'power2.out' }
    );
  }, [heroDishIdx]);

  // Hero entrance animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.25 });
      tl.fromTo('.hero-eyebrow', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.65, ease: 'power3.out' })
        .fromTo('.hero-line-1', { y: 55, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85, ease: 'power3.out' }, '-=0.35')
        .fromTo('.hero-line-2', { y: 55, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85, ease: 'power3.out' }, '-=0.65')
        .fromTo('.hero-subtitle', { y: 25, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.65, ease: 'power2.out' }, '-=0.45')
        .fromTo('.hero-cta', { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, ease: 'power2.out', stagger: 0.1 }, '-=0.35')
        .fromTo('.hero-scroll', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45 }, '-=0.2');

      gsap.to('.hero-bg-img', {
        yPercent: 22,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.fromTo(
        '.hero-badge',
        { scale: 0.8, autoAlpha: 0 },
        { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.8)', stagger: 0.12, delay: 1.0 }
      );
    }, heroRef);
    return () => ctx.revert();
  }, []);

  useSectionReveal(featuredRef);
  useSectionReveal(matcherRef);
  useSectionReveal(storyRef);
  useSectionReveal(diningExpRef);
  useSectionReveal(offersRef);

  // Stats counter animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      const stats = document.querySelectorAll('[data-count]');
      stats.forEach((el) => {
        const target = parseFloat(el.dataset.count);
        if (isNaN(target)) return;
        const countObj = { val: 0 };
        gsap.to(countObj, {
          val: target,
          duration: 1.8,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          onUpdate: () => {
            el.textContent = Number.isInteger(target)
              ? Math.floor(countObj.val).toLocaleString()
              : countObj.val.toFixed(1);
          },
        });
      });
    });
    return () => ctx.revert();
  }, []);

  // Filtered dishes for the Interactive Craving Matcher
  const matchedDishes = useMemo(() => {
    let list = allDishes.length ? allDishes : MENU_ITEMS;
    if (cravingMood !== 'all') {
      list = list.filter((d) => d.category === cravingMood);
    }
    if (dietFilter === 'veg') list = list.filter((d) => d.isVeg);
    if (dietFilter === 'nonveg') list = list.filter((d) => !d.isVeg);
    if (heatFilter === 'spicy') list = list.filter((d) => d.isSpicy);
    if (heatFilter === 'mild') list = list.filter((d) => !d.isSpicy);
    return list.slice(0, 6);
  }, [allDishes, cravingMood, dietFilter, heatFilter]);

  const showcasePool = featuredDishes.length > 0 ? featuredDishes : MENU_ITEMS.slice(0, 5);
  const currentHeroDish = showcasePool[heroDishIdx % showcasePool.length];

  const handleSurpriseMe = () => {
    const pool = matchedDishes.length > 0 ? matchedDishes : allDishes;
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSurpriseDish(pick);
    toast.success(`Chef recommends: ${pick.name}!`, { icon: '👨‍🍳' });
  };

  const handleQuickTasteAdd = (dish) => {
    if (!dish) return;
    addItem({
      cartId: `${dish.id}-quick`,
      id: dish.id,
      name: dish.name,
      price: Number(dish.price || 0),
      image: getImageUrl(dish.imageUrl || dish.image),
      isVeg: dish.isVeg,
      quantity: 1,
    });
  };

  return (
    <div className="overflow-x-hidden">
      {/* ═══ HERO SECTION ═══ */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Background image with parallax */}
        <div className="hero-bg-img absolute inset-0 scale-110">
          <img
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1800&q=80"
            alt="Restaurant ambiance"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0" style={{ background: 'var(--hero-vignette)' }} />
        </div>

        {/* Vibrant ambient orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute -top-24 -left-24 w-[460px] h-[460px] rounded-full blur-[130px] opacity-25"
            style={{ background: 'var(--accent-primary)' }}
          />
          <div
            className="absolute bottom-10 -right-24 w-[420px] h-[420px] rounded-full blur-[130px] opacity-20"
            style={{ background: 'var(--accent-secondary)' }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 text-center lg:text-left flex flex-col items-center lg:items-start">
            <div className="hero-eyebrow section-label mb-5">
              <span className="spice-dot" />
              <span>Mumbai's Interactive Fine Dining</span>
              <span className="spice-dot" />
            </div>

            <div className="overflow-hidden mb-1">
              <h1 className="hero-title hero-line-1 text-cream-gradient">
                Where Spice
              </h1>
            </div>
            <div className="overflow-hidden mb-6 flex flex-wrap items-baseline justify-center lg:justify-start gap-4">
              <h1 className="hero-title hero-line-2" style={{ color: 'var(--text-primary)' }}>
                Meets
              </h1>
              <span
                ref={wordRef}
                onClick={() => setWordIdx((i) => (i + 1) % HERO_WORDS.length)}
                className="hero-title text-gold-gradient cursor-pointer select-none inline-block"
                title="Click to cycle"
              >
                {HERO_WORDS[wordIdx]}
              </span>
            </div>

            <p className="hero-subtitle text-lg max-w-xl leading-relaxed mb-8" style={{ color: 'var(--text-secondary)' }}>
              Experience India reimagined — ancestral spices, interactive flame-kissed tasting menus, and live dining crafted for modern palates.
            </p>

            {/* CTAs */}
            <div className="hero-cta flex flex-wrap justify-center lg:justify-start gap-4 mb-12">
              <Link to="/menu" className="btn-primary text-sm py-4 px-8">
                Explore the Menu <ArrowRight size={16} />
              </Link>
              <a href="#craving-matcher" className="btn-outline text-sm py-4 px-7">
                <Sparkles size={15} /> Find Your Craving
              </a>
              <Link to="/story" className="btn-ghost text-sm py-4 px-5">
                <Play size={14} className="fill-current" /> Our Story
              </Link>
            </div>

            {/* Hero stats */}
            <div className="hero-cta flex items-center gap-6 sm:gap-8 text-center lg:text-left">
              {[
                { val: 4.9, label: 'Patron Rating', suffix: ' / 5', isFloat: true },
                { val: 12000, label: 'Feasts Served', suffix: '+' },
                { val: 3, label: 'Culinary Honors', suffix: '' },
              ].map(({ val, label, suffix, isFloat }) => (
                <div
                  key={label}
                  className="pr-6 border-r last:border-0 last:pr-0"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <div
                    className="font-display text-2xl font-bold"
                    style={{ fontFamily: 'Playfair Display, serif', color: 'var(--accent-secondary)' }}
                  >
                    <span data-count={val}>{isFloat ? val.toFixed(1) : val.toLocaleString()}</span>
                    {suffix}
                  </div>
                  <div className="text-[11px] uppercase tracking-widest mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Interactive Dish Tasting Carousel */}
          <div className="lg:col-span-5 flex justify-center">
            {currentHeroDish && (
              <div
                ref={showcaseRef}
                className="hero-badge w-full max-w-sm rounded-3xl p-5 glass border shadow-2xl relative overflow-hidden"
                style={{
                  borderColor: 'var(--glass-accent-border)',
                  boxShadow: '0 25px 60px rgba(0,0,0,0.45), 0 0 40px var(--glow-color)',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="badge badge-gold text-[10px]">
                    Tasting Spotlight · {(heroDishIdx % showcasePool.length) + 1}/{showcasePool.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setHeroDishIdx((i) => (i - 1 + showcasePool.length) % showcasePool.length)}
                      className="p-1.5 rounded-full glass hover:scale-110 transition-transform"
                      aria-label="Previous featured dish"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroDishIdx((i) => (i + 1) % showcasePool.length)}
                      className="p-1.5 rounded-full glass hover:scale-110 transition-transform"
                      aria-label="Next featured dish"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>

                <Link to={`/menu/${currentHeroDish.id}`} className="block group">
                  <div className="relative h-56 rounded-2xl overflow-hidden mb-4">
                    <img
                      src={getImageUrl(currentHeroDish.imageUrl || currentHeroDish.image)}
                      alt={currentHeroDish.name}
                      onError={(e) => { e.target.src = DEFAULT_FOOD_IMAGE; }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs font-semibold text-white">
                      <Star size={12} className="fill-current" style={{ color: 'var(--accent-secondary)' }} />
                      {currentHeroDish.rating || 4.9}
                    </div>
                    {currentHeroDish.isSpicy && (
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-orange-600/90 text-white text-[10px] font-bold flex items-center gap-1">
                        <Flame size={10} /> Spiced
                      </div>
                    )}
                  </div>
                </Link>

                <h3
                  className="font-display font-bold text-xl mb-1"
                  style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}
                >
                  {currentHeroDish.name}
                </h3>
                <p className="text-xs line-clamp-2 mb-4" style={{ color: 'var(--text-muted)' }}>
                  {currentHeroDish.description}
                </p>

                <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
                  <span className="font-mono font-bold text-xl" style={{ color: 'var(--accent-secondary)' }}>
                    ₹{Number(currentHeroDish.price || 0).toFixed(0)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuickTasteAdd(currentHeroDish)}
                    className="btn-primary text-xs py-2.5 px-5"
                  >
                    <Plus size={14} /> Quick Add
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="hero-scroll absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
          <span className="text-[0.65rem] tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
            Scroll
          </span>
          <ChevronDown size={16} className="animate-bounce" style={{ color: 'var(--accent-primary)' }} />
        </div>
      </section>

      {/* ═══ MARQUEE ═══ */}
      <div className="border-y" style={{ borderColor: 'var(--border-color)', background: 'var(--bg-secondary)' }}>
        <Marquee items={MARQUEE_ITEMS} />
      </div>

      {/* ═══ INTERACTIVE CRAVING & MOOD MATCHER ═══ */}
      <section
        id="craving-matcher"
        ref={matcherRef}
        className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        <div
          data-reveal
          className="rounded-3xl p-6 sm:p-10 border relative overflow-hidden"
          style={{
            background: 'var(--bg-secondary)',
            borderColor: 'var(--glass-accent-border)',
            boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
          }}
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <div className="section-label">
                <span className="spice-dot" />
                Interactive Palate Matcher
              </div>
              <h2
                className="font-display font-bold text-3xl sm:text-4xl"
                style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}
              >
                What Are You <span className="text-gold-gradient">Craving Tonight?</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={handleSurpriseMe}
              className="btn-primary text-xs py-3 px-6 self-start lg:self-auto"
            >
              <Shuffle size={14} /> Surprise Me with a Dish
            </button>
          </div>

          {/* Interactive Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b" style={{ borderColor: 'var(--border-color)' }}>
            {/* Mood Pills */}
            <div className="flex flex-wrap gap-2">
              {CRAVING_MOODS.map((m) => {
                const active = cravingMood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCravingMood(m.id)}
                    className="px-4 py-2 rounded-full text-xs font-semibold border transition-all hover:scale-105"
                    style={{
                      background: active ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))' : 'var(--bg-card)',
                      color: active ? 'var(--btn-text)' : 'var(--text-secondary)',
                      borderColor: active ? 'transparent' : 'var(--border-color)',
                    }}
                  >
                    {m.icon} {m.label}
                  </button>
                );
              })}
            </div>

            {/* Diet & Heat Toggles */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDietFilter((d) => (d === 'veg' ? 'all' : 'veg'))}
                className="px-3.5 py-2 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition-all"
                style={{
                  background: dietFilter === 'veg' ? 'rgba(16, 185, 129, 0.18)' : 'var(--bg-card)',
                  color: dietFilter === 'veg' ? '#34d399' : 'var(--text-muted)',
                  borderColor: dietFilter === 'veg' ? 'rgba(16, 185, 129, 0.45)' : 'var(--border-color)',
                }}
              >
                <Leaf size={12} /> Pure Veg
              </button>

              <button
                type="button"
                onClick={() => setHeatFilter((h) => (h === 'spicy' ? 'all' : 'spicy'))}
                className="px-3.5 py-2 rounded-full text-xs font-semibold border flex items-center gap-1.5 transition-all"
                style={{
                  background: heatFilter === 'spicy' ? 'rgba(255, 107, 53, 0.2)' : 'var(--bg-card)',
                  color: heatFilter === 'spicy' ? 'var(--accent-primary)' : 'var(--text-muted)',
                  borderColor: heatFilter === 'spicy' ? 'var(--accent-primary)' : 'var(--border-color)',
                }}
              >
                <Flame size={12} /> Fiery Spiced
              </button>
            </div>
          </div>

          {/* Highlighted Surprise Dish Banner */}
          {surpriseDish && (
            <div
              className="mb-8 p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4"
              style={{
                background: 'var(--glass-accent-bg)',
                borderColor: 'var(--accent-primary)',
              }}
            >
              <div className="flex items-center gap-4">
                <img
                  src={getImageUrl(surpriseDish.imageUrl || surpriseDish.image)}
                  alt={surpriseDish.name}
                  onError={(e) => { e.target.src = DEFAULT_FOOD_IMAGE; }}
                  className="w-16 h-16 rounded-xl object-cover"
                />
                <div>
                  <span className="text-[10px] uppercase tracking-widest font-bold" style={{ color: 'var(--accent-primary)' }}>
                    Chef's Surprise Pick
                  </span>
                  <h4 className="font-display font-bold text-lg" style={{ color: 'var(--text-primary)' }}>
                    {surpriseDish.name} · ₹{Number(surpriseDish.price || 0).toFixed(0)}
                  </h4>
                  <p className="text-xs line-clamp-1" style={{ color: 'var(--text-muted)' }}>
                    {surpriseDish.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickTasteAdd(surpriseDish)}
                  className="btn-primary text-xs py-2.5 px-5"
                >
                  <Plus size={14} /> Add Pick
                </button>
                <Link to={`/menu/${surpriseDish.id}`} className="btn-outline text-xs py-2.5 px-4">
                  View
                </Link>
              </div>
            </div>
          )}

          {/* Matching Dishes Grid */}
          {matchedDishes.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
                No dishes match that exact mood combo — try widening your filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCravingMood('all');
                  setDietFilter('all');
                  setHeatFilter('all');
                }}
                className="btn-outline text-xs py-2 px-5"
              >
                Reset Matcher
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {matchedDishes.map((dish) => (
                <FoodCard key={dish.id} item={dish} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══ FEATURED DISHES ═══ */}
      <section ref={featuredRef} className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div data-reveal className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="section-label">
              <span className="spice-dot" />
              Chef's Recommendations
            </div>
            <h2
              className="font-display font-bold text-4xl md:text-5xl"
              style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}
            >
              Signature
              <span className="block text-gold-gradient">Masterpieces</span>
            </h2>
          </div>
          <Link to="/menu" className="btn-outline flex-shrink-0">
            View Full Menu <ArrowRight size={15} />
          </Link>
        </div>

        {loadingDishes ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-2xl h-80 animate-pulse p-4 border"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
              >
                <div className="w-full h-44 rounded-xl mb-4" style={{ background: 'var(--bg-elevated)' }} />
                <div className="h-4 rounded w-3/4 mb-2" style={{ background: 'var(--bg-elevated)' }} />
                <div className="h-3 rounded w-1/2" style={{ background: 'var(--bg-elevated)' }} />
              </div>
            ))}
          </div>
        ) : featuredDishes.length > 0 ? (
          <div data-reveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredDishes.map((dish) => (
              <FoodCard key={dish.id} item={dish} />
            ))}
          </div>
        ) : (
          <div
            className="text-center py-16 rounded-3xl border"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
          >
            <UtensilsCrossed size={48} className="mx-auto mb-4 opacity-40" style={{ color: 'var(--accent-primary)' }} />
            <h3 className="font-serif font-bold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>
              Curating Seasonal Specialties
            </h3>
            <p className="text-sm max-w-md mx-auto mb-6" style={{ color: 'var(--text-muted)' }}>
              Our culinary team is refining today's signature preparations. Browse our full carte du jour.
            </p>
            <Link to="/menu" className="btn-primary text-xs py-3 px-6">
              Browse Entire Menu
            </Link>
          </div>
        )}
      </section>

      {/* ═══ STORY SECTION ═══ */}
      <section ref={storyRef} className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1600891964092-4316c288032e?w=1800&q=80"
            alt="Kitchen"
            className="w-full h-full object-cover opacity-20"
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to right, var(--bg-primary) 45%, transparent 100%)' }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div data-reveal className="section-label mb-4">
              <span className="spice-dot" />
              The Savoria Story
            </div>
            <h2
              data-reveal
              className="font-display font-bold text-4xl md:text-5xl leading-tight mb-8"
              style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}
            >
              A Journey Through
              <span className="block text-gold-gradient">14 States of India</span>
            </h2>

            <div className="space-y-8">
              {STORY_CHAPTERS.map((chapter, i) => (
                <div key={i} data-reveal className="flex gap-5">
                  <div className="flex-shrink-0 mt-1">
                    <div
                      className="w-8 h-8 rounded-full glass-gold flex items-center justify-center text-xs font-bold"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {i + 1}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--accent-primary)' }}>
                      {chapter.label} · {chapter.stat}
                    </p>
                    <h3
                      className="font-display text-xl font-semibold mb-2"
                      style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}
                    >
                      {chapter.title}
                    </h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                      {chapter.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div data-reveal className="mt-10">
              <Link to="/story" className="btn-primary">
                Read Our Full Story <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>

        {/* Awards panel */}
        <div data-reveal className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {AWARDS.map((award, i) => (
              <div key={i} className="glass-gold rounded-2xl p-5 flex items-center gap-4">
                <Award size={28} className="flex-shrink-0" style={{ color: 'var(--accent-secondary)' }} />
                <div>
                  <p className="text-xs mb-0.5" style={{ color: 'var(--text-muted)' }}>
                    {award.year} · {award.org}
                  </p>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {award.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ BESTSELLERS ═══ */}
      {bestsellerDishes.length > 0 && (
        <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t" style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="section-label">
                <span className="spice-dot" />
                Patron Favorites
              </div>
              <h2
                className="font-display font-bold text-4xl md:text-5xl"
                style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}
              >
                Our Bestsellers
              </h2>
            </div>
            <Link to="/menu" className="btn-outline flex-shrink-0">
              Order Now <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {bestsellerDishes.map((dish) => (
              <FoodCard key={dish.id} item={dish} />
            ))}
          </div>
        </section>
      )}

      {/* ═══ CURATED EXPERIENCES & OFFERS ═══ */}
      <section ref={offersRef} className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div data-reveal className="text-center mb-12">
          <div className="section-label justify-center">
            <span className="spice-dot" />
            Curated Experiences
            <span className="spice-dot" />
          </div>
          <h2
            className="font-display font-bold text-4xl md:text-5xl"
            style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}
          >
            Savoria <span className="text-gold-gradient">Happenings</span>
          </h2>
        </div>

        <div data-reveal className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {OFFERS.map((offer) => (
            <div
              key={offer.id}
              className="card-dark relative rounded-3xl p-8 overflow-hidden"
            >
              <div className="badge badge-gold mb-4">{offer.badge}</div>
              <h3
                className="font-display text-2xl font-bold mb-3"
                style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}
              >
                {offer.title}
              </h3>
              <p className="text-sm mb-6 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {offer.description}
              </p>
              <div
                className="flex items-center justify-between border-t pt-4"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <div>
                  <p className="font-bold text-lg" style={{ color: 'var(--accent-primary)' }}>
                    {offer.discount}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {offer.validTill}
                  </p>
                </div>
                <Link to="/menu" className="btn-outline text-xs py-2 px-4">
                  Experience
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ THE DINING AMBIANCE ═══ */}
      <section ref={diningExpRef} className="py-24" style={{ background: 'var(--bg-secondary)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal className="text-center mb-16">
            <div className="section-label justify-center">
              <span className="spice-dot" />
              Gastronomic Artistry
              <span className="spice-dot" />
            </div>
            <h2
              className="font-display font-bold text-4xl md:text-5xl"
              style={{ fontFamily: 'Playfair Display, serif', color: 'var(--text-primary)' }}
            >
              The Savoria <span className="text-gold-gradient">Standards</span>
            </h2>
          </div>

          <div data-reveal className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Wine,
                title: 'Heritage Cellar & Spirits',
                desc: 'Expertly paired beverage programs curated to balance delicate smoke, rich saffron, and pungent roasted spices.',
              },
              {
                icon: Sparkles,
                title: 'Charcoal Clay Ovens',
                desc: 'Tandoors fired with select hardwoods reaching 900°F to guarantee authentic char and smoky depth on every skewer.',
              },
              {
                icon: ShieldCheck,
                title: 'Ethically Sourced Harvest',
                desc: 'Every pinch of Kashmiri saffron, Malabar pepper, and organic dairy is directly sourced from multi-generational farming families.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="card-dark p-8">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-6"
                    style={{ background: 'var(--glass-accent-bg)', color: 'var(--accent-primary)' }}
                  >
                    <Icon size={24} />
                  </div>
                  <h3 className="text-lg font-serif font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ FINAL CTA ═══ */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1800&q=80"
            alt="Restaurant"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0" style={{ background: 'var(--hero-vignette)' }} />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <UtensilsCrossed size={40} className="mx-auto mb-6" style={{ color: 'var(--accent-primary)' }} />
          <h2
            className="font-display font-bold text-4xl md:text-5xl mb-6"
            style={{ fontFamily: 'Playfair Display, serif', lineHeight: '1.1', color: 'var(--text-primary)' }}
          >
            Ready to Experience <span className="text-gold-gradient">Savoria?</span>
          </h2>
          <p className="text-lg mb-8" style={{ color: 'var(--text-muted)' }}>
            Order online for delivery or dine in. Each dish is prepared with intention, warmth, and the finest ingredients.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/menu" className="btn-primary text-sm py-4 px-10">
              Order Now <ArrowRight size={15} />
            </Link>
            <a href="tel:+919876543210" className="btn-outline text-sm py-4 px-10">
              Reserve a Table
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
