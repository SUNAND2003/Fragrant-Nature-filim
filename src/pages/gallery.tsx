import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router";

import type { Film } from "@/lib/films";
import { useFilms, useGallery } from "@/lib/content";
import { usePageMeta } from "@/lib/use-page-meta";
import { PageTitle, Reveal } from "@/components/site";

type RatioDims = { w: number; h: number };

type Frame = {
  src: string;
  caption?: string | undefined;
  no: string;
  index: number;
  width?: number | null;
  height?: number | null;
};

type ShotFilm = Pick<Film, "title" | "slug" | "genre" | "year"> & {
  poster?: string | undefined;
  director?: string | undefined;
  runtime?: string | undefined;
  tagline?: string | undefined;
  synopsis?: string | undefined;
  cast?: string[] | undefined;
  release?: string | undefined;
  accent?: string | undefined;
};

type ShotSet = { film: ShotFilm; frames: Frame[] };

type ClassifiedFrame = {
  frame: Frame;
  ratio: number;
};

const buildSets = (films: Film[]): ShotSet[] =>
  films.map((film) => {
    const urls = [film.poster, film.banner, film.still].filter((u): u is string => Boolean(u));
    const uniqueUrls = Array.from(new Set(urls));
    const frames: Frame[] = uniqueUrls.map((src, index) => ({
      src,
      no: String(index + 1).padStart(2, "0"),
      index,
    }));
    return { film, frames };
  });

function getFrameRatio(frame: Frame, measured: Record<string, RatioDims>): number {
  if (frame.width && frame.height && frame.width > 0 && frame.height > 0) {
    return frame.width / frame.height;
  }
  const m = measured[frame.src];
  if (m && m.w > 0 && m.h > 0) {
    return m.w / m.h;
  }
  return 2 / 3;
}

/**
 * Groups frames into horizontal justified rows based on natural aspect ratio
 * sums so every item in a row shares the same height with zero cropping.
 */
function buildJustifiedRows(
  frames: Frame[],
  measured: Record<string, RatioDims>,
  targetRatioSum = 3.8,
): { items: ClassifiedFrame[]; sum: number }[] {
  const rows: { items: ClassifiedFrame[]; sum: number }[] = [];
  let current: ClassifiedFrame[] = [];
  let sum = 0;

  for (const frame of frames) {
    const ratio = getFrameRatio(frame, measured);
    const classified: ClassifiedFrame = { frame, ratio };

    if (current.length > 0 && sum + ratio > targetRatioSum + 1.0 && sum >= 2.4) {
      rows.push({ items: current, sum });
      current = [classified];
      sum = ratio;
    } else {
      current.push(classified);
      sum += ratio;
      if (sum >= targetRatioSum) {
        rows.push({ items: current, sum });
        current = [];
        sum = 0;
      }
    }
  }

  if (current.length > 0) {
    rows.push({ items: current, sum });
  }

  return rows;
}

export function GalleryPage() {
  usePageMeta({
    title: "Gallery — Fragrant Nature",
    description: "Photo sets from the Fragrant Nature slate, film by film.",
  });

  const films = useFilms();
  const gallery = useGallery();

  const sets = useMemo<ShotSet[]>(() => {
    if (gallery && gallery.length > 0) {
      return gallery.map((item) => {
        const matchedFilm = films.find(
          (f) => f.slug === item.filmSlug || f.title.toLowerCase() === item.filmTitle.toLowerCase(),
        );
        const poster = item.poster || matchedFilm?.poster || "";
        const frames: Frame[] = item.images.map((img, idx) => ({
          src: img.url,
          caption: img.caption,
          no: String(idx + 1).padStart(2, "0"),
          index: idx,
          width: img.width ?? null,
          height: img.height ?? null,
        }));

        return {
          film: {
            title: item.filmTitle,
            slug:
              item.filmSlug ||
              matchedFilm?.slug ||
              item.filmTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            genre: item.genre || matchedFilm?.genre || "Cinema",
            year: item.year || matchedFilm?.year || 2026,
            poster,
            director: matchedFilm?.director,
            runtime: matchedFilm?.runtime,
            tagline: matchedFilm?.tagline,
            synopsis: matchedFilm?.synopsis,
            cast: matchedFilm?.cast,
            release: matchedFilm?.release,
            accent: matchedFilm?.accent,
          },
          frames: frames.length > 0 ? frames : poster ? [{ src: poster, no: "01", index: 0 }] : [],
        };
      });
    }
    return buildSets(films);
  }, [gallery, films]);

  const [open, setOpen] = useState<{ set: number; frame: number } | null>(null);
  const [measured, setMeasured] = useState<Record<string, RatioDims>>({});

  const recordDimensions = useCallback((src: string, w: number, h: number) => {
    if (!src || w <= 0 || h <= 0) return;
    setMeasured((prev) => {
      const existing = prev[src];
      if (existing && existing.w === w && existing.h === h) return prev;
      return { ...prev, [src]: { w, h } };
    });
  }, []);

  // Pre-probe image ratios for frames that don't yet have stored DB dimensions,
  // so rows arrange smoothly without waiting on lazy scroll.
  useEffect(() => {
    if (typeof Image === "undefined") return;
    let cancelled = false;

    const pendingSrcs = new Set<string>();
    for (const s of sets) {
      for (const f of s.frames) {
        if ((!f.width || !f.height) && !measured[f.src]) {
          pendingSrcs.add(f.src);
        }
      }
    }

    pendingSrcs.forEach((src) => {
      const img = new Image();
      img.onload = () => {
        if (!cancelled && img.naturalWidth > 0 && img.naturalHeight > 0) {
          recordDimensions(src, img.naturalWidth, img.naturalHeight);
        }
      };
      img.src = src;
    });

    return () => {
      cancelled = true;
    };
  }, [sets, measured, recordDimensions]);

  // Lightbox: Escape closes, arrow keys move within the open film's set.
  useEffect(() => {
    if (open === null) return;
    const frames = sets[open.set]?.frames;
    if (!frames || frames.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight")
        setOpen((o) => (o ? { ...o, frame: (o.frame + 1) % frames.length } : o));
      if (e.key === "ArrowLeft")
        setOpen((o) => (o ? { ...o, frame: (o.frame - 1 + frames.length) % frames.length } : o));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, sets]);

  const active = open ? (sets[open.set] ?? null) : null;
  const frame = open && active ? (active.frames[open.frame] ?? null) : null;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <>
      <PageTitle eyebrow={`${sets.length} photo sets`} title="The" outline="Gallery" />

      <div className="mx-auto max-w-[1600px] space-y-10 px-5 pb-10 sm:space-y-14 sm:pb-16 md:space-y-28 md:px-10 md:pb-24">
        {sets.map((s, si) => (
          <Reveal key={s.film.slug}>
            {/* Film heading */}
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4 md:mb-6">
              <div>
                <p className="font-sans text-xs font-bold uppercase tracking-tight text-neon-ink">
                  {s.film.genre} · {s.film.year}
                </p>
                <h2 className="mt-2 font-display text-3xl leading-none sm:text-4xl md:text-5xl">
                  {s.film.title}
                </h2>
              </div>
              <div className="flex items-center gap-6">
                <span className="font-sans text-xs font-bold uppercase tracking-tight text-muted-foreground">
                  {pad(s.frames.length)} photos
                </span>
                <Link
                  to={`/films/${s.film.slug}`}
                  className="font-sans text-xs font-bold uppercase tracking-tight text-foreground underline-offset-8 transition-colors hover:text-neon-ink hover:underline"
                >
                  Details →
                </Link>
              </div>
            </div>

            <JustifiedRowsView
              frames={s.frames}
              film={s.film}
              measured={measured}
              onMeasure={recordDimensions}
              onOpen={(fi) => setOpen({ set: si, frame: fi })}
            />
          </Reveal>
        ))}
      </div>

      <AnimatePresence>
        {active && frame && open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${active.film.title} — photo ${frame.no}`}
            onClick={() => setOpen(null)}
            className="theme-dark fixed inset-0 z-[70] flex flex-col items-center justify-center gap-4 bg-black/95 p-4 pt-16 sm:p-5 md:p-10"
          >
            <button
              type="button"
              aria-label="Close gallery"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(null);
              }}
              className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white backdrop-blur transition-colors hover:border-neon hover:bg-neon hover:text-primary-foreground"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                className="h-5 w-5"
                aria-hidden
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation();
                setOpen((o) =>
                  o
                    ? { ...o, frame: (o.frame - 1 + active.frames.length) % active.frames.length }
                    : o,
                );
              }}
              className="absolute left-2 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white backdrop-blur transition-colors hover:border-neon hover:bg-neon hover:text-primary-foreground sm:left-3 sm:h-11 sm:w-11 md:left-6"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation();
                setOpen((o) => (o ? { ...o, frame: (o.frame + 1) % active.frames.length } : o));
              }}
              className="absolute right-2 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white backdrop-blur transition-colors hover:border-neon hover:bg-neon hover:text-primary-foreground sm:right-3 sm:h-11 sm:w-11 md:right-6"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>

            <motion.div
              key={`${active.film.slug}-${frame.no}`}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[70dvh] max-w-[94vw] overflow-hidden rounded-2xl bg-black/85 flex items-center justify-center p-1.5 sm:max-h-[78vh] sm:max-w-[90vw] sm:p-3 shadow-2xl"
            >
              <img
                src={frame.src}
                alt={`${active.film.title} — photo ${frame.no}`}
                className="max-h-[66dvh] max-w-[90vw] h-auto w-auto object-contain object-center rounded-lg select-none sm:max-h-[74vh] sm:max-w-[86vw]"
              />
            </motion.div>

            <div className="text-center" onClick={(e) => e.stopPropagation()}>
              <p className="font-display text-2xl md:text-3xl">{active.film.title}</p>
              <p className="mt-1 font-sans text-xs font-bold uppercase tracking-tight text-neon-ink">
                {active.film.genre} — {frame.no} / {pad(active.frames.length)}
              </p>
              {frame.caption && (
                <p className="mt-1 font-sans text-xs text-neutral-400">{frame.caption}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function DynamicTile({
  item,
  filmTitle,
  className = "",
  style,
  eager,
  onMeasure,
  onClick,
}: {
  item: ClassifiedFrame;
  filmTitle: string;
  className?: string;
  style?: CSSProperties;
  eager: boolean;
  onMeasure: (src: string, w: number, h: number) => void;
  onClick: () => void;
}) {
  const { frame } = item;
  const [loaded, setLoaded] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open ${filmTitle} photo ${frame.no}`}
      style={style}
      className={`group relative flex w-full items-center justify-center overflow-hidden rounded-xl sm:rounded-2xl bg-neutral-950 ${className}`}
    >
      {!loaded && (
        <div className="absolute inset-0 bg-neutral-900/60 animate-pulse pointer-events-none" />
      )}
      <img
        src={frame.src}
        alt={frame.caption || `${filmTitle} — photo ${frame.no}`}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onLoad={(e) => {
          setLoaded(true);
          const { naturalWidth, naturalHeight } = e.currentTarget;
          if (naturalWidth > 0 && naturalHeight > 0) {
            onMeasure(frame.src, naturalWidth, naturalHeight);
          }
        }}
        className="h-full w-full object-cover object-center transition-transform duration-[1.2s] ease-out group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 img-shade opacity-85 transition-opacity duration-500 group-hover:opacity-65"
      />
    </button>
  );
}

function FilmInfoFillerCard({
  film,
  flexWeight,
  colSpanClass = "",
  compactMobile = false,
}: {
  film: ShotFilm;
  flexWeight: number;
  colSpanClass?: string;
  compactMobile?: boolean;
}) {
  const castPreview = film.cast && film.cast.length > 0 ? film.cast.slice(0, 3).join(" · ") : null;

  return (
    <div
      style={{ flex: `${flexWeight} 1 0%` }}
      className={`relative flex min-w-0 flex-col justify-between overflow-hidden rounded-xl sm:rounded-2xl border border-neutral-800/80 bg-neutral-950 text-white shadow-sm ${
        compactMobile ? "p-3 sm:p-6 md:p-8" : "p-5 sm:p-6 md:p-8"
      } ${colSpanClass}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-15 blur-3xl"
        style={{ backgroundColor: film.accent || "#84cc16" }}
      />

      <div
        className={
          compactMobile ? "relative z-10 space-y-1.5 sm:space-y-3" : "relative z-10 space-y-3"
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <span
            className={
              compactMobile
                ? "font-sans text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-neon-ink"
                : "font-sans text-[11px] font-bold uppercase tracking-wider text-neon-ink"
            }
          >
            {film.genre} · {film.year}
          </span>
          {film.runtime && (
            <span
              className={
                compactMobile
                  ? "rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[9px] sm:text-[10px] font-semibold text-neutral-300"
                  : "rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-neutral-300"
              }
            >
              {film.runtime}
            </span>
          )}
        </div>

        <p
          className={
            compactMobile
              ? "font-display text-sm uppercase leading-tight text-white line-clamp-2 sm:line-clamp-none sm:text-2xl lg:text-3xl"
              : "font-display text-2xl uppercase leading-tight text-white lg:text-3xl"
          }
        >
          {film.tagline ? `“${film.tagline}”` : `About ${film.title}`}
        </p>

        <p
          className={
            compactMobile
              ? "font-sans text-[10px] leading-snug text-neutral-300 line-clamp-2 sm:line-clamp-4 sm:text-xs md:text-sm"
              : "font-sans text-xs leading-relaxed text-neutral-300 line-clamp-4 md:text-sm"
          }
        >
          {film.synopsis ||
            `Explore production stills, full cast & crew credits, and screening availability for ${film.title}.`}
        </p>
      </div>

      <div
        className={
          compactMobile
            ? "relative z-10 mt-2.5 flex flex-wrap items-end justify-between gap-2 border-t border-white/10 pt-2 sm:mt-5 sm:gap-4 sm:pt-4"
            : "relative z-10 mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-4"
        }
      >
        <div className="min-w-0 space-y-0.5">
          {film.director && (
            <p
              className={
                compactMobile
                  ? "truncate font-sans text-[10px] font-semibold text-neutral-200 sm:text-xs"
                  : "truncate font-sans text-xs font-semibold text-neutral-200"
              }
            >
              Dir. {film.director}
            </p>
          )}
          {castPreview && (
            <p
              className={
                compactMobile
                  ? "hidden truncate font-sans text-[11px] text-neutral-400 sm:block"
                  : "truncate font-sans text-[11px] text-neutral-400"
              }
            >
              {castPreview}
            </p>
          )}
          {!film.director && film.release && (
            <p
              className={
                compactMobile
                  ? "truncate font-sans text-[10px] text-neutral-400 sm:text-xs"
                  : "truncate font-sans text-xs text-neutral-400"
              }
            >
              {film.release}
            </p>
          )}
        </div>

        <Link
          to={`/films/${film.slug}`}
          className={
            compactMobile
              ? "inline-flex shrink-0 items-center gap-1 rounded-full bg-neon-ink px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-wider text-black transition-opacity hover:opacity-90 sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
              : "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-neon-ink px-4 py-2 font-sans text-xs font-bold uppercase tracking-wider text-black transition-opacity hover:opacity-90"
          }
        >
          View Film →
        </Link>
      </div>
    </div>
  );
}

function useIsMobileGrid() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 640 : false,
  );
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isMobile;
}

function buildMobilePairRows(
  frames: Frame[],
  measured: Record<string, RatioDims>,
): { items: ClassifiedFrame[]; sum: number }[] {
  const rows: { items: ClassifiedFrame[]; sum: number }[] = [];
  for (let i = 0; i < frames.length; i += 2) {
    const slice = frames.slice(i, i + 2).map((frame) => ({
      frame,
      ratio: getFrameRatio(frame, measured),
    }));
    const sum = slice.reduce((acc, item) => acc + item.ratio, 0);
    rows.push({ items: slice, sum });
  }
  return rows;
}

function JustifiedRowsView({
  frames,
  film,
  measured,
  onMeasure,
  onOpen,
}: {
  frames: Frame[];
  film: ShotFilm;
  measured: Record<string, RatioDims>;
  onMeasure: (src: string, w: number, h: number) => void;
  onOpen: (index: number) => void;
}) {
  const isMobile = useIsMobileGrid();
  const rows = useMemo(
    () => (isMobile ? buildMobilePairRows(frames, measured) : buildJustifiedRows(frames, measured)),
    [isMobile, frames, measured],
  );

  return (
    <div className="space-y-2.5 sm:space-y-4 md:space-y-5">
      {rows.map((row, rowIdx) => {
        const isTrailingPartial =
          rowIdx === rows.length - 1 && (isMobile ? row.items.length === 1 : row.sum < 2.6);

        if (isTrailingPartial) {
          const remainingFlex = isMobile
            ? Math.max(1.2, 2.6 - row.sum)
            : Math.max(1.25, 3.8 - row.sum);

          return (
            <div key={rowIdx} className="flex items-stretch gap-2.5 sm:gap-4 md:gap-5">
              {row.items.map((item) => (
                <DynamicTile
                  key={item.frame.no}
                  item={item}
                  filmTitle={film.title}
                  eager={item.frame.index < 4}
                  style={{
                    flex: `${item.ratio} 1 0%`,
                    aspectRatio: `${item.ratio}`,
                  }}
                  className="min-w-0"
                  onMeasure={onMeasure}
                  onClick={() => onOpen(item.frame.index)}
                />
              ))}
              <FilmInfoFillerCard film={film} flexWeight={remainingFlex} compactMobile={isMobile} />
            </div>
          );
        }

        return (
          <div key={rowIdx} className="flex items-stretch gap-2.5 sm:gap-4 md:gap-5">
            {row.items.map((item) => (
              <DynamicTile
                key={item.frame.no}
                item={item}
                filmTitle={film.title}
                eager={item.frame.index < 4}
                style={{
                  flex: `${item.ratio} 1 0%`,
                  aspectRatio: `${item.ratio}`,
                }}
                className="min-w-0"
                onMeasure={onMeasure}
                onClick={() => onOpen(item.frame.index)}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
