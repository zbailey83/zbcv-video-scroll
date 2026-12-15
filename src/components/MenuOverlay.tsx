import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { PROFILE, VENTURES, type VentureItem } from '../data/projects';

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  onSelectVenture: (venture: VentureItem) => void;
  onOpenContact: () => void;
  onJumpToGrid: () => void;
}

export function MenuOverlay({
  open,
  onClose,
  onSelectVenture,
  onOpenContact,
  onJumpToGrid,
}: MenuOverlayProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const publicVentures = VENTURES.filter((v) => v.inGrid);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Zach Bailey Index Menu"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0a0a0b] text-[#f4f1ea]"
    >
      <div className="mx-auto flex min-h-full max-w-[1380px] flex-col px-5 py-6 md:px-8 md:py-7">
        {/* Header row aligned with hero top bar */}
        <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.14)] pb-5">
          <div className="flex items-center gap-2.5 text-[19px] font-semibold tracking-[0.09em]">
            <svg viewBox="0 0 22 18" className="h-[18px] w-[22px] fill-[#f4f1ea]" aria-hidden="true">
              <path d="M11 0l11 18h-6.200L11 9.600 6.200 18H0z" />
            </svg>
            <span>{PROFILE.handle}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContact();
              }}
              className="flex h-8 items-center gap-2 rounded-full border border-[rgba(244,241,234,0.55)] px-4 text-[12px] font-medium tracking-[0.06em] text-[#f4f1ea] transition-colors hover:bg-[#f4f1ea] hover:text-[#0a0a0b] cursor-pointer whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              LET&apos;S TALK
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="flex h-8 items-center gap-2 rounded-full border border-[rgba(244,241,234,0.55)] px-4 text-[12px] font-medium tracking-[0.06em] text-[#f4f1ea] transition-colors hover:bg-[#f4f1ea] hover:text-[#0a0a0b] cursor-pointer whitespace-nowrap"
            >
              CLOSE
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Main 2-column architectural grid */}
        <div className="grid flex-1 grid-cols-1 gap-12 py-10 lg:grid-cols-12 lg:gap-16">
          {/* Left column: Profile & Experience */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-5">
            <div className="space-y-6">
              <p className="font-mono-tech text-[11.5px] tracking-[0.06em] text-[#8d8b86]">
                {PROFILE.location}
              </p>
              <h2 className="text-[clamp(32px,4vw,54px)] font-normal leading-[1.02] tracking-[-0.04em]">
                {PROFILE.name}
              </h2>
              <p className="max-w-[44ch] text-[15px] leading-[1.6] text-[#f4f1ea]/85">
                {PROFILE.bio}
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onJumpToGrid();
                  }}
                  className="font-mono-tech border-b border-[rgba(244,241,234,0.35)] pb-1.5 text-[11.5px] tracking-[0.06em] text-[#f4f1ea] transition-colors hover:border-[#f4f1ea] cursor-pointer"
                >
                  JUMP TO 3×2 VENTURE GRID →
                </button>
                <a
                  href="https://zachbcv.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-tech inline-flex items-center gap-1.5 border-b border-[rgba(244,241,234,0.2)] pb-1.5 text-[11.5px] tracking-[0.06em] text-[#8d8b86] transition-colors hover:border-[#f4f1ea] hover:text-[#f4f1ea]"
                >
                  ZACHBCV.COM
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Experience */}
            <div className="space-y-4 border-t border-[rgba(244,241,234,0.14)] pt-6">
              <div className="font-mono-tech text-[11px] tracking-[0.08em] text-[#8d8b86]">
                EXPERIENCE &amp; ROLES
              </div>
              <div className="divide-y divide-[rgba(244,241,234,0.1)]">
                {PROFILE.experience.map((item) => (
                  <div key={item.role} className="py-3.5 first:pt-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-[14.5px] font-medium text-[#f4f1ea]">{item.role}</span>
                      <span className="font-mono-tech text-[11px] text-[#8d8b86]">{item.org}</span>
                    </div>
                    <p className="mt-1 text-[13px] leading-[1.5] text-[#8d8b86]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: Public Ventures Index */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-7">
            <div>
              <div className="font-mono-tech mb-4 flex items-center justify-between text-[11px] tracking-[0.08em] text-[#8d8b86]">
                <span>PUBLIC INDEX · 06 VENTURES</span>
                <span>SELECT TO INSPECT</span>
              </div>
              <div className="divide-y divide-[rgba(244,241,234,0.14)] border-y border-[rgba(244,241,234,0.14)]">
                {publicVentures.map((venture) => (
                  <button
                    key={venture.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectVenture(venture);
                    }}
                    className="group flex w-full items-start justify-between gap-4 py-4 text-left transition-colors hover:bg-[rgba(244,241,234,0.03)] cursor-pointer px-2 -mx-2"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono-tech text-[11px] text-[#8d8b86]">
                        {venture.index}
                      </span>
                      <div>
                        <div className="text-[19px] font-normal tracking-[-0.02em] text-[#f4f1ea] group-hover:translate-x-1 transition-transform">
                          {venture.title}
                        </div>
                        <p className="mt-0.5 max-w-[46ch] text-[13px] leading-[1.45] text-[#8d8b86]">
                          {venture.summary}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1 pt-1">
                      <span className="font-mono-tech text-[11px] text-[#f4f1ea]/80">
                        {venture.domain}
                      </span>
                      <span className="font-mono-tech text-[10.5px] text-[#8d8b86]">
                        {venture.category}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* External links footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {PROFILE.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono-tech inline-flex items-center gap-1 text-[11.5px] tracking-[0.04em] text-[#8d8b86] transition-colors hover:text-[#f4f1ea]"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                ))}
              </div>
              <span className="font-mono-tech text-[11px] text-[#8d8b86]">
                AI SYSTEMS / SEARCH / MEDIA / VENTURES
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
