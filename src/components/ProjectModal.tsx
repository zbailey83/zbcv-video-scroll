import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { R2_BASE, VENTURES, type VentureItem } from '../data/projects';

interface ProjectModalProps {
  venture: VentureItem | null;
  onClose: () => void;
  onSelectVenture: (venture: VentureItem) => void;
  onOpenContact: () => void;
}

export function ProjectModal({
  venture,
  onClose,
  onSelectVenture,
  onOpenContact,
}: ProjectModalProps) {
  const gridVentures = VENTURES.filter((v) => v.inGrid);

  useEffect(() => {
    if (!venture) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      const idx = gridVentures.findIndex((v) => v.id === venture.id);
      if (idx === -1) return;
      if (e.key === 'ArrowRight') {
        onSelectVenture(gridVentures[(idx + 1) % gridVentures.length]);
      } else if (e.key === 'ArrowLeft') {
        onSelectVenture(gridVentures[(idx - 1 + gridVentures.length) % gridVentures.length]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [venture, onClose, onSelectVenture, gridVentures]);

  if (!venture) return null;

  const currentIdx = gridVentures.findIndex((v) => v.id === venture.id);
  const prevVenture =
    currentIdx >= 0
      ? gridVentures[(currentIdx - 1 + gridVentures.length) % gridVentures.length]
      : null;
  const nextVenture =
    currentIdx >= 0 ? gridVentures[(currentIdx + 1) % gridVentures.length] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={venture.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0a0b]/95 p-4 md:p-8"
    >
      <div className="flex max-h-[92vh] w-full max-w-[1040px] flex-col overflow-y-auto border border-[rgba(244,241,234,0.14)] bg-[#0a0a0b] text-[#f4f1ea]">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[rgba(244,241,234,0.14)] px-5 py-4 md:px-7">
          <div className="font-mono-tech flex items-center gap-3 text-[11.5px] tracking-[0.06em] text-[#8d8b86]">
            <span className="text-[#f4f1ea]">{venture.index}</span>
            <span>/</span>
            <span>{venture.category}</span>
            <span className="hidden sm:inline">/</span>
            <span className="hidden sm:inline">{venture.role}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="flex h-8 items-center gap-1.5 rounded-full border border-[rgba(244,241,234,0.45)] px-3.5 text-[11.5px] font-medium tracking-[0.06em] text-[#f4f1ea] transition-colors hover:bg-[#f4f1ea] hover:text-[#0a0a0b] cursor-pointer"
          >
            CLOSE
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Video frame */}
          <div className="border-b border-[rgba(244,241,234,0.14)] bg-[#131315] lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <video
                key={venture.id}
                src={R2_BASE + venture.videoPath}
                crossOrigin="anonymous"
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Editorial copy */}
          <div className="flex flex-col justify-between gap-6 p-6 md:p-7 lg:col-span-5">
            <div className="space-y-4">
              <div className="font-mono-tech text-[11.5px] tracking-[0.05em] text-[#8d8b86]">
                {venture.domain}
              </div>
              <h2 className="text-[clamp(26px,2.8vw,38px)] font-normal leading-[1.06] tracking-[-0.035em] text-[#f4f1ea]">
                {venture.title}
              </h2>
              <p className="text-[14.5px] leading-[1.6] text-[#f4f1ea]/90">{venture.summary}</p>
              <p className="text-[13.5px] leading-[1.6] text-[#8d8b86]">{venture.details}</p>

              <div className="border-t border-[rgba(244,241,234,0.14)] pt-4">
                <div className="font-mono-tech mb-2 text-[10.5px] tracking-[0.08em] text-[#8d8b86]">
                  FOCUS AREAS
                </div>
                <div className="font-mono-tech text-[11.5px] leading-[1.8] text-[#f4f1ea]/85">
                  {venture.focus.join('  /  ')}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={venture.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-2 rounded-full bg-[#f4f1ea] px-5 text-[12px] font-medium tracking-[0.05em] text-[#0a0a0b] transition-opacity hover:opacity-85 whitespace-nowrap"
              >
                VISIT {venture.domain.toUpperCase()}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenContact();
                }}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-[rgba(244,241,234,0.45)] px-4 text-[12px] font-medium tracking-[0.05em] text-[#f4f1ea] transition-colors hover:bg-[#f4f1ea] hover:text-[#0a0a0b] cursor-pointer whitespace-nowrap"
              >
                INQUIRE
              </button>
            </div>
          </div>
        </div>

        {/* Footer pager */}
        {prevVenture && nextVenture && (
          <div className="flex items-center justify-between border-t border-[rgba(244,241,234,0.14)] px-5 py-3.5 md:px-7">
            <button
              type="button"
              onClick={() => onSelectVenture(prevVenture)}
              className="font-mono-tech inline-flex items-center gap-2 text-[11.5px] tracking-[0.05em] text-[#8d8b86] transition-colors hover:text-[#f4f1ea] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{prevVenture.title}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectVenture(nextVenture)}
              className="font-mono-tech inline-flex items-center gap-2 text-[11.5px] tracking-[0.05em] text-[#8d8b86] transition-colors hover:text-[#f4f1ea] cursor-pointer"
            >
              <span>{nextVenture.title}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
