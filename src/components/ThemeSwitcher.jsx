import { useState, useRef, useEffect } from 'react';
import { Palette, Check, Sparkles, X } from 'lucide-react';
import { gsap } from 'gsap';
import { useTheme } from '../contexts/ThemeContext';

export default function ThemeSwitcher({ compact = false }) {
  const { themeId, theme, themes, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!open || !popoverRef.current) return;
    gsap.fromTo(
      popoverRef.current,
      { y: 12, scale: 0.94, autoAlpha: 0 },
      { y: 0, scale: 1, autoAlpha: 1, duration: 0.28, ease: 'power3.out' }
    );
  }, [open]);

  if (compact) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full glass border transition-all hover:scale-105"
          style={{ borderColor: 'var(--glass-accent-border)' }}
          aria-label="Switch color theme"
          title={`Theme: ${theme.name}`}
        >
          <span
            className="w-3 h-3 rounded-full"
            style={{
              background: `linear-gradient(135deg, ${theme.preview[1]}, ${theme.preview[2]})`,
            }}
          />
          <Palette size={14} style={{ color: 'var(--accent-primary)' }} />
        </button>

        {open && (
          <>
            <div className="fixed inset-0 z-[510]" onClick={() => setOpen(false)} />
            <div
              ref={popoverRef}
              className="absolute right-0 top-12 w-64 rounded-2xl p-3 z-[520] shadow-2xl border"
              style={{
                background: 'var(--bg-card)',
                borderColor: 'var(--border-color)',
              }}
            >
              <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b" style={{ borderColor: 'var(--border-color)' }}>
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                  <Sparkles size={12} /> Mood & Palette
                </span>
                <button onClick={() => setOpen(false)} className="p-1 rounded-lg opacity-60 hover:opacity-100">
                  <X size={13} />
                </button>
              </div>
              <div className="space-y-1.5">
                {themes.map((t) => {
                  const active = t.id === themeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTheme(t.id);
                        setOpen(false);
                      }}
                      className="w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition-all"
                      style={{
                        background: active ? 'var(--glass-accent-bg)' : 'transparent',
                        border: active ? '1px solid var(--glass-accent-border)' : '1px solid transparent',
                      }}
                    >
                      <div className="flex -space-x-1">
                        {t.preview.map((c, idx) => (
                          <span
                            key={idx}
                            className="w-4 h-4 rounded-full border border-white/20"
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                          {t.name}
                        </p>
                        <p className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                          {t.tagline}
                        </p>
                      </div>
                      {active && <Check size={14} style={{ color: 'var(--accent-primary)' }} />}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-[450]">
      {open && (
        <div
          ref={popoverRef}
          className="mb-3 w-72 rounded-2xl p-4 shadow-2xl border backdrop-blur-xl"
          style={{
            background: 'var(--bg-card)',
            borderColor: 'var(--glass-accent-border)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest flex items-center gap-1.5" style={{ color: 'var(--accent-primary)' }}>
                <Sparkles size={12} /> Interactive Mood
              </p>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Switch dining palette live
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
              aria-label="Close theme picker"
            >
              <X size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {themes.map((t) => {
              const active = t.id === themeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className="flex items-center gap-3 p-2.5 rounded-xl text-left transition-all hover:scale-[1.01]"
                  style={{
                    background: active ? 'var(--glass-accent-bg)' : 'var(--bg-secondary)',
                    border: active ? '1px solid var(--accent-primary)' : '1px solid var(--border-color)',
                  }}
                >
                  <div className="flex -space-x-1.5 flex-shrink-0">
                    {t.preview.map((c, idx) => (
                      <span
                        key={idx}
                        className="w-5 h-5 rounded-full border border-white/25 shadow-sm"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {t.name}
                    </p>
                    <p className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                      {t.tagline}
                    </p>
                  </div>
                  {active && <Check size={14} style={{ color: 'var(--accent-primary)' }} />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2.5 px-4 py-2.5 rounded-full shadow-2xl border backdrop-blur-xl transition-all hover:scale-105 active:scale-95"
        style={{
          background: 'var(--bg-card)',
          borderColor: 'var(--glass-accent-border)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.45), 0 0 18px var(--glow-color)',
        }}
        aria-label="Toggle color mood switcher"
      >
        <span
          className="w-4 h-4 rounded-full animate-pulse"
          style={{ background: `linear-gradient(135deg, ${theme.preview[1]}, ${theme.preview[2]})` }}
        />
        <span className="text-xs font-semibold hidden sm:inline" style={{ color: 'var(--text-primary)' }}>
          {theme.name}
        </span>
        <Palette size={15} style={{ color: 'var(--accent-primary)' }} />
      </button>
    </div>
  );
}
