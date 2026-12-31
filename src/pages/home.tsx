import { Link } from "react-router";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

import { toHeroCleanSrc, type Award, type Film } from "@/lib/films";
import laurelImg from "@/assets/laurel.png";
import { useAwards, useContent, useFilmLookup, useFilms } from "@/lib/content";
import { useLikes } from "@/lib/likes";
import { usePageMeta } from "@/lib/use-page-meta";
import GhostFibers from "@/components/ghost-fibers";
import {
  FilmCard,
  PlayButton,
  Reveal,
  ScreenRequestButton,
  SmartRailImage,
  TrailerModal,
  useImageRatio,
} from "@/components/site";

const SLIDE_DURATION = 7000;

function HeroSlideArtwork({ film }: { film: Film; isDriftAlt?: boolean; parallaxY?: any }) {
  const desktopSrc = toHeroCleanSrc(film.banner || film.poster);
  const mobileSrc = toHeroCleanSrc(film.poster || film.banner);
  const { isPortrait } = useImageRatio(desktopSrc);

  return (
    <motion.div
      key={film.slug}
      className="absolute inset-0 h-full w-full overflow-hidden bg-neutral-950"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* Ambient background glow for seamless depth */}
      <picture className="pointer-events-none select-none">
        {desktopSrc && <source media="(min-width: 768px)" srcSet={desktopSrc} />}
        <img
          src={mobileSrc}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center scale-110 blur-3xl opacity-35"
        />
      </picture>

      {/* Main hero image: portrait poster full-screen on mobile, 16:9 banner full-screen on desktop */}
      <picture className="select-none">
        {desktopSrc && <source media="(min-width: 768px)" srcSet={desktopSrc} />}
        <img
          src={mobileSrc}
          alt={film.title}
          fetchPriority="high"
          decoding="async"
          className={`absolute inset-0 h-full w-full select-none object-cover object-center ${
            isPortrait ? "md:object-contain md:object-right md:pr-16 lg:pr-28" : "md:object-fill"
          }`}
        />
      </picture>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 img-shade" />
    </motion.div>
  );
}

function HeroCarousel() {
  const films = useFilms();
  // The hero rotates the films the admin marked as featured (static
  // catalogue: every film qualifies).
  const featured = films.filter((f) => f.featured ?? true);
  const slides = featured.length ? featured : films;
  const [index, setIndex] = useState(0);
  const [nav, setNav] = useState(0);
  const [progress, setProgress] = useState(0);
  const [trailer, setTrailer] = useState(false);
  const film = slides[Math.min(index, Math.max(slides.length - 1, 0))]!;
  const { likes, toggle: toggleLike } = useLikes();
  const liked = likes.includes(film.slug);

  const sectionRef = useRef<HTMLElement>(null);

  // Manual navigation: jump to a specific slide or step by delta, always
  // wrapping. Bumping `nav` remounts the autoplay effect, so the timer and
  // progress bar restart from zero on every manual change.
  const goTo = (i: number) => {
    setIndex(((i % slides.length) + slides.length) % slides.length);
    setNav((n) => n + 1);
  };

  // NEON-style parallax: the frame drifts slower than the page while the
  // hero scrolls away (the wrapper is oversized so no gap can appear).
  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 800], [0, 35]);

  // Autoplay: advance to the next slide, driving the progress bar as we go.
  useEffect(() => {
    if (trailer) return;
    setProgress(0);
    const started = Date.now();
    const id = window.setInterval(() => {
      const p = (Date.now() - started) / SLIDE_DURATION;
      if (p >= 1) {
        setIndex((i) => (i + 1) % slides.length);
      } else {
        setProgress(p);
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [index, nav, trailer, slides.length]);

  const handleSectionClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        "button, a, input, select, textarea, [role='dialog'], [data-interactive='true']",
      )
    ) {
      return;
    }
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    if (relX < rect.width / 2) {
      goTo(index - 1);
    } else {
      goTo(index + 1);
    }
  };

  return (
    <section
      ref={sectionRef}
      onClick={handleSectionClick}
      className="theme-dark select-none"
      style={{ "--hero-accent": film.accent } as CSSProperties}
    >
      <div className="relative h-[100svh] w-full overflow-hidden bg-background text-foreground">
        <AnimatePresence initial={false}>
          <HeroSlideArtwork
            key={film.slug}
            film={film}
            isDriftAlt={index % 2 !== 0}
            parallaxY={parallaxY}
          />
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-0 scrim-b opacity-50" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent md:hidden" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-scrim/60 via-scrim/25 to-transparent" />

        <div className="relative z-10 flex h-full items-end px-5 pb-16 pt-24 md:items-end md:px-10 md:pb-24 md:pt-28">
          <AnimatePresence mode="wait">
            <motion.div
              key={film.slug}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
              className="w-full max-w-[1200px]"
            >
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="line-clamp-1 font-sans text-[11px] md:text-xs font-bold uppercase tracking-tight text-[color:var(--hero-accent)] transition-colors duration-700 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
              >
                {film.status === "now" ? "Now in theaters" : "Coming soon"} — {film.laurels[0]}
              </motion.p>
              <h1 className="mt-2 sm:mt-3 md:mt-4 flex flex-wrap items-end gap-x-[0.18em] gap-y-[0.04em] pb-3 sm:pb-4 md:pb-8 font-display text-[clamp(2.5rem,11vw,4.5rem)] md:text-[clamp(3rem,11vw,10rem)] uppercase leading-[0.84] md:leading-[0.82] text-[color:var(--hero-accent)] transition-colors duration-700 drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
                {film.title.split(" ").map((w, i) => (
                  <span key={w} className="inline-block overflow-hidden">
                    <motion.span
                      className="block"
                      initial={{ y: "110%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.9, delay: 0.1 + i * 0.09, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {w}
                    </motion.span>
                  </span>
                ))}
              </h1>
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 sm:mt-6 md:mt-10 flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-6 sm:gap-y-3 md:gap-x-8 md:gap-y-4"
              >
                <PlayButton onClick={() => setTrailer(true)} color={film.accent} compact />
                <ScreenRequestButton film={film} color={film.accent} compact />
                <button
                  type="button"
                  onClick={() => toggleLike(film.slug)}
                  aria-pressed={liked}
                  aria-label={liked ? `Unlike ${film.title}` : `Like ${film.title}`}
                  className={`flex h-9 w-9 sm:h-11 sm:w-11 md:h-14 md:w-14 items-center justify-center rounded-full border transition-colors ${
                    liked
                      ? "border-[var(--hero-accent)] bg-[var(--hero-accent)] text-primary-foreground"
                      : "border-white/70 text-white hover:border-[var(--hero-accent)] hover:bg-[var(--hero-accent)] hover:text-primary-foreground"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill={liked ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 md:h-5 md:w-5"
                    aria-hidden
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>
                <span className="w-full sm:w-auto font-sans text-[11px] sm:text-xs font-bold uppercase tracking-tight text-white/80">
                  {film.year} · {film.genre}
                </span>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="absolute inset-x-0 bottom-5 z-20 flex items-center justify-center px-5 pointer-events-none md:bottom-8">
          <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5 bg-black/45 backdrop-blur-md px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full border border-white/10 shadow-lg">
            {slides.map((f, i) => (
              <button
                key={f.slug}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show ${f.title}`}
                aria-current={i === index}
                className={`h-1 md:h-1.5 rounded-full border transition-all duration-300 ${
                  i === index
                    ? "w-6 sm:w-8 border-[var(--hero-accent)] bg-[var(--hero-accent)]"
                    : "w-1.5 sm:w-2 border-white/60 hover:bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 h-[2px] md:h-[3px] bg-white/15">
          <div
            className="h-full bg-[var(--hero-accent)] transition-colors duration-700"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      <TrailerModal film={film} open={trailer} onClose={() => setTrailer(false)} />
    </section>
  );
}

/** NEON-style "Watch Now" strip — horizontally scrolling 16:9 stills with
 *  hover actions (like + trailer) and prev/next controls in the heading. */
function WatchNow() {
  const films = useFilms();
  const rowRef = useRef<HTMLDivElement>(null);
  const { likes, toggle } = useLikes();
  const [trailerFilm, setTrailerFilm] = useState<Film>(films[0] as Film);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const nudge = (dir: 1 | -1) => {
    const row = rowRef.current;
    if (!row) return;
    row.scrollBy({
      left: dir * Math.max(260, Math.round(row.clientWidth * 0.7)),
      behavior: "smooth",
    });
  };

  return (
    <section>
      <div className="relative z-[1] mx-auto mb-5 flex max-w-[1600px] flex-wrap items-end justify-between gap-4 px-5 pt-8 sm:mb-6 sm:pt-12 md:mb-8 md:px-10 md:pt-24">
        <Reveal className="flex items-end gap-4 md:gap-6">
          <h2 className="font-display text-4xl leading-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] md:text-5xl">
            Watch
            <br />
            <span className="text-neon-ink">Now</span>
          </h2>
          <div className="flex gap-2 pb-1">
            <button
              type="button"
              onClick={() => nudge(-1)}
              aria-label="Scroll to previous titles"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-background/35 backdrop-blur-sm transition-colors hover:border-foreground"
            >
              <svg viewBox="0 0 9 8" fill="currentColor" className="h-2.5 w-3" aria-hidden>
                <path d="M8.71385 4.30769L1.17538 4.30769L4.40615 7.53846L4 8L0 4L4 0L4.40615 0.461538L1.17538 3.69231L8.71385 3.69231L8.71385 4.30769Z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => nudge(1)}
              aria-label="Scroll to next titles"
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-background/35 backdrop-blur-sm transition-colors hover:border-foreground"
            >
              <svg viewBox="0 0 10 8" fill="currentColor" className="h-2.5 w-3" aria-hidden>
                <path d="M0.713888 3.69231L8.25235 3.69231L5.02158 0.461538L5.42773 0L9.42773 4L5.42773 8L5.02158 7.53846L8.25235 4.30769L0.713888 4.30769L0.713888 3.69231Z" />
              </svg>
            </button>
          </div>
        </Reveal>
        <Link
          to="/films"
          className="font-sans text-xs font-bold uppercase tracking-tight drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)] hover:underline hover:text-neon-ink"
        >
          All movies →
        </Link>
      </div>

      <div
        ref={rowRef}
        className="no-scrollbar relative z-[1] mx-auto flex max-w-[1600px] snap-x gap-4 overflow-x-auto scroll-pl-5 px-5 pb-8 sm:pb-12 md:gap-6 md:scroll-pl-10 md:px-10 md:pb-24"
      >
        {films.map((f, i) => {
          const liked = likes.includes(f.slug);
          return (
            <div
              key={f.slug}
              className="group w-[76vw] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-3rem)/3)]"
            >
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-neutral-950 flex items-center justify-center">
                <SmartRailImage
                  src={f.still || f.banner || f.poster}
                  alt={`${f.title} still`}
                  loading={i < 4 ? "eager" : "lazy"}
                  fit="fill"
                />
                <div className="pointer-events-none absolute inset-0 scrim-b opacity-60 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100" />
                {f.status === "upcoming" && (
                  <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-black/45 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white backdrop-blur">
                    Coming soon
                  </span>
                )}
                <Link
                  to={`/films/${f.slug}`}
                  aria-label={`View ${f.title}`}
                  className="absolute inset-0 rounded-2xl"
                />
                <div className="pointer-events-auto absolute bottom-3 left-3 flex gap-2 text-white opacity-100 transition-opacity duration-300 md:pointer-events-none md:opacity-0 md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:opacity-100">
                  <button
                    type="button"
                    onClick={() => toggle(f.slug)}
                    aria-pressed={liked}
                    aria-label={liked ? `Unlike ${f.title}` : `Like ${f.title}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-full bg-black/50 backdrop-blur transition-colors hover:text-neon ${liked ? "text-neon" : ""}`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill={liked ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth={1.6}
                      className="h-5 w-5"
                      aria-hidden
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTrailerFilm(f);
                      setTrailerOpen(true);
                    }}
                    aria-label={`Play ${f.title} trailer`}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black/50 backdrop-blur transition-colors hover:text-neon"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinejoin="round"
                      className="h-5 w-5"
                      aria-hidden
                    >
                      <path d="M7 4.5l12 7.5-12 7.5z" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
                  aria-hidden
                >
                  <path d="M5.3522 5H19M19 5V18.6478M19 5L5 19" />
                </svg>
                <Link
                  to={`/films/${f.slug}`}
                  className="font-sans text-sm font-bold uppercase tracking-tight transition-transform duration-300 group-hover:translate-x-1 hover:text-neon-ink"
                >
                  {f.title}
                </Link>
                <span className="ml-auto font-sans text-xs font-semibold uppercase tracking-tight text-muted-foreground">
                  {f.year}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <TrailerModal film={trailerFilm} open={trailerOpen} onClose={() => setTrailerOpen(false)} />
    </section>
  );
}

/** Award Winners section matching the exact design of neonrated.com */
function AwardWinners() {
  const rowRef = useRef<HTMLDivElement>(null);
  const getFilm = useFilmLookup();
  const awardsList = useAwards();
  const [trailerFilm, setTrailerFilm] = useState<Film | null>(null);
  const { likes, toggle: toggleLike } = useLikes();

  const nudge = (dir: 1 | -1) => {
    const row = rowRef.current;
    if (!row) return;
    row.scrollBy({
      left: dir * Math.max(320, Math.round(row.clientWidth * 0.75)),
      behavior: "smooth",
    });
  };

  // Straight from the awards collection — the rail shows whichever honors the
  // admin has on file, paired with the film each honor belongs to.
  const awardFilms = awardsList
    .map((award) => ({ award, film: getFilm(award.filmSlug) }))
    .filter((entry): entry is { award: Award; film: Film } => Boolean(entry.film))
    .slice(0, 8);

  return (
    <section>
      <div className="relative z-[1] mx-auto mb-5 flex max-w-[1600px] flex-wrap items-end justify-between gap-4 px-5 pt-8 sm:mb-6 sm:pt-12 md:px-10 md:pt-20">
        <div className="flex items-end gap-4 md:gap-6">
          <h2 className="font-display text-4xl uppercase leading-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] md:text-5xl lg:text-6xl">
            Award
            <br />
            <span className="text-neon-ink">Winners</span>
          </h2>
          <div className="flex gap-2 pb-1">
            <button
              type="button"
              onClick={() => nudge(-1)}
              aria-label="Scroll to previous award winners"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background/35 backdrop-blur-sm transition-colors hover:border-foreground"
            >
              <svg viewBox="0 0 9 8" fill="currentColor" className="h-2.5 w-3" aria-hidden>
                <path d="M8.71385 4.30769L1.17538 4.30769L4.40615 7.53846L4 8L0 4L4 0L4.40615 0.461538L1.17538 3.69231L8.71385 3.69231L8.71385 4.30769Z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => nudge(1)}
              aria-label="Scroll to next award winners"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background/35 backdrop-blur-sm transition-colors hover:border-foreground"
            >
              <svg viewBox="0 0 10 8" fill="currentColor" className="h-2.5 w-3" aria-hidden>
                <path d="M0.713888 3.69231L8.25235 3.69231L5.02158 0.461538L5.42773 0L9.42773 4L5.42773 8L5.02158 7.53846L8.25235 4.30769L0.713888 4.30769L0.713888 3.69231Z" />
              </svg>
            </button>
          </div>
        </div>

        <Link
          to="/awards"
          className="font-sans text-xs font-bold uppercase tracking-tight drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)] hover:underline hover:text-neon-ink"
        >
          All awards →
        </Link>
      </div>

      <div
        ref={rowRef}
        className="no-scrollbar relative z-[1] flex snap-x gap-4 sm:gap-5 overflow-x-auto scroll-pl-5 px-5 pb-8 sm:pb-12 md:scroll-pl-10 md:px-10 md:pb-20"
      >
        {awardFilms.map(({ award, film: f }, index) => {
          const liked = likes.includes(f.slug);
          return (
            <div
              key={`${f.slug}-${award.id ?? index}`}
              className="group w-[76vw] shrink-0 snap-start sm:w-[320px] md:w-[350px] lg:w-[380px]"
            >
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-neutral-950 flex items-center justify-center">
                <SmartRailImage
                  src={f.still || f.banner || f.poster}
                  alt={`${f.title} still`}
                  loading="lazy"
                  fit="fill"
                />
                <div className="pointer-events-none absolute inset-0 scrim-b opacity-60 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100" />
                <Link
                  to={`/films/${f.slug}`}
                  aria-label={`View ${f.title}`}
                  className="absolute inset-0 rounded-2xl"
                />
                <div className="pointer-events-auto absolute bottom-3.5 left-3.5 flex gap-2 text-white opacity-100 transition-opacity duration-300 md:pointer-events-none md:opacity-0 md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:opacity-100">
                  <button
                    type="button"
                    onClick={() => toggleLike(f.slug)}
                    aria-pressed={liked}
                    aria-label={liked ? `Unlike ${f.title}` : `Like ${f.title}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-full bg-black/50 backdrop-blur transition-colors hover:text-neon ${liked ? "text-neon" : ""}`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill={liked ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth={1.6}
                      className="h-5 w-5"
                      aria-hidden
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrailerFilm(f)}
                    aria-label={`Play ${f.title} trailer`}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black/50 backdrop-blur transition-colors hover:text-neon"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinejoin="round"
                      className="h-5 w-5"
                      aria-hidden
                    >
                      <path d="M7 4.5l12 7.5-12 7.5z" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 px-0.5">
                <Link
                  to={`/films/${f.slug}`}
                  className="inline-flex items-center gap-2 font-sans text-sm font-bold uppercase tracking-tight transition-colors group-hover:text-neon-ink md:text-base"
                >
                  <span>{f.title}</span>
                  <img
                    src={laurelImg}
                    alt="Festival Laurel"
                    title={award.award}
                    className="h-5.5 w-auto shrink-0 object-contain transition-transform duration-300 group-hover:scale-110"
                  />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Kept mounted while a winner exists so the modal's exit animation runs. */}
      {awardFilms[0] && (
        <TrailerModal
          film={trailerFilm ?? awardFilms[0].film}
          open={Boolean(trailerFilm)}
          onClose={() => setTrailerFilm(null)}
        />
      )}
    </section>
  );
}

export function HomePage() {
  usePageMeta({
    title: "Fragrant Nature — Independent Cinema, Loud",
    description:
      "Fragrant Nature is an independent film studio releasing bold, award-winning cinema.",
  });

  const { films, news } = useContent();
  const getFilm = useFilmLookup();
  const [f1, f2, f3] = films.filter((f) => f.status === "now");
  const [active, setActive] = useState(0);

  // Top 3 Coming Soon films: any film with a 4th slot poster (comingSoonBanner)
  // or marked upcoming comes to the top; older ones beyond 3 drop off.
  const comingSoonFilms = useMemo(() => {
    const list = films.filter((f) => Boolean(f.comingSoonBanner) || f.status === "upcoming");
    return list
      .sort((a, b) => {
        if (Boolean(a.comingSoonBanner) !== Boolean(b.comingSoonBanner)) {
          return a.comingSoonBanner ? -1 : 1;
        }
        return 0;
      })
      .slice(0, 3);
  }, [films]);

  return (
    <>
      <HeroCarousel />

      <section>
        <div className="mx-auto max-w-[1600px] px-5 py-8 sm:py-12 md:px-10 md:py-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-8 md:mb-12">
            <Reveal>
              <h2 className="font-display text-4xl sm:text-5xl md:text-7xl">
                Now
                <br />
                <span className="text-neon-ink">Showing</span>
              </h2>
            </Reveal>
            <Link
              to="/films"
              className="font-sans text-xs font-bold uppercase tracking-tight hover:underline hover:text-neon-ink"
            >
              All movies →
            </Link>
          </div>
          <div className="grid grid-cols-12 gap-3 sm:gap-4 md:gap-5">
            {f1 && (
              <div className="col-span-7">
                <FilmCard film={f1} index={0} tall aspect="aspect-[4/3]" compactMobile />
              </div>
            )}
            {(f2 || f3) && (
              <div className="grid col-span-5 gap-3 sm:gap-4 md:gap-5">
                {f2 && <FilmCard film={f2} index={1} aspect="aspect-[2/1]" compactMobile />}
                {f3 && <FilmCard film={f3} index={2} aspect="aspect-[2/1]" compactMobile />}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="theme-dark border-y border-border bg-background py-8 text-foreground sm:py-12 md:py-24">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <p className="mb-4 font-sans text-xs font-bold uppercase tracking-tight text-accent sm:mb-6 md:mb-8">
            Coming soon
          </p>
          <div className="grid grid-cols-12 items-center gap-4 sm:gap-6 md:grid-cols-2 md:gap-10">
            <div className="col-span-7 md:col-span-1 min-w-0">
              {comingSoonFilms.map((f, i) => (
                <Link
                  key={f.slug}
                  to={`/films/${f.slug}`}
                  onMouseEnter={() => setActive(i)}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group flex flex-col gap-1 border-b border-border py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 sm:py-4 md:py-6"
                >
                  <span
                    className={`font-display text-2xl leading-[0.95] tracking-[0.02em] transition-all duration-500 sm:text-4xl sm:leading-[0.86] sm:tracking-[0.03em] md:text-6xl ${active === i ? "translate-x-1.5 sm:translate-x-4 text-neon-ink" : "text-white/85 sm:text-outline"}`}
                  >
                    {f.title}
                  </span>
                  <span className="font-sans text-[10px] leading-snug sm:text-xs font-bold uppercase tracking-tight text-white/60 sm:text-muted-foreground">
                    {f.release}
                  </span>
                </Link>
              ))}
            </div>
            <div className="group relative col-span-5 md:col-span-1 flex aspect-[2/3] w-full max-w-[380px] justify-self-center overflow-hidden rounded-xl sm:rounded-2xl bg-neutral-950 shadow-2xl items-center justify-center lg:max-w-[400px]">
              {comingSoonFilms.map((f, i) => {
                const previewSrc = f.comingSoonBanner || f.poster || f.still || f.banner || "";
                return (
                  <motion.div
                    key={f.slug}
                    animate={{ opacity: active === i ? 1 : 0 }}
                    transition={{ duration: 0.6 }}
                    className={`absolute inset-0 h-full w-full overflow-hidden flex items-center justify-center ${
                      active === i ? "pointer-events-auto" : "pointer-events-none"
                    }`}
                  >
                    <SmartRailImage
                      src={previewSrc}
                      alt={f.title}
                      loading={i === 0 ? "eager" : "lazy"}
                      orientation="portrait"
                      className={active === i ? "scale-100" : "scale-105"}
                    />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="relative overflow-x-clip bg-background">
        {/* One sticky viewport-sized GhostFibers canvas flowing seamlessly across Watch Now, Stats & Award Winners */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <div className="sticky top-0 h-[100svh] w-full overflow-hidden opacity-75">
            <GhostFibers
              glowColor="#8b5cf6"
              layers={3}
              twist={1.2}
              threads={72}
              fiberStyle="dots"
              depthOfField={0.85}
              hoverEffect="focus"
              intro
              mouseInteraction
              lineColor="#dfd1fc"
              secondaryColor="#6f4ac5"
              gradient="depth"
              waves={1}
              volume={0.7}
              spread={1}
              scale={1}
              rotation={18}
              perspective={0.65}
              density={1}
              thickness={1}
              tips={0}
              foldGlow={1}
              speed={0.5}
              flow={0.4}
              rollSpeed={0.15}
              focusDepth={0}
              particles={0.5}
              sparkle={0.5}
              glow={0.8}
              brightness={1}
              vignette={0.3}
              grain={0.06}
              mouseStrength={1}
              pulseOnClick
              lightMode={false}
            />
          </div>
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-background via-background/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-background via-background/70 to-transparent" />
        </div>

        <WatchNow />

        <section>
          <div className="relative z-[1] mx-auto max-w-[1600px] px-5 py-8 sm:py-12 md:px-10 md:py-24">
            <Reveal>
              <p className="max-w-5xl font-display text-3xl drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)] md:text-6xl">
                We make movies that <span className="text-accent">refuse</span> to be ignored.
              </p>
            </Reveal>
            <div className="mt-5 grid grid-cols-2 sm:mt-10 md:mt-16 md:grid-cols-4">
              {[
                ["42", "Movies released"],
                ["118", "Festival awards"],
                ["9", "Oscar noms"],
                ["∞", "Midnight screenings"],
              ].map(([n, l], i) => (
                <Reveal
                  key={l}
                  delay={i * 0.08}
                  className="border-border/70 bg-background/20 p-4 backdrop-blur-[1px] sm:p-8 odd:border-r max-md:[&:nth-child(-n+2)]:border-b md:border-r md:last:border-r-0"
                >
                  <p className="font-display text-4xl text-neon-ink drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] sm:text-5xl md:text-6xl">
                    {n}
                  </p>
                  <p className="mt-2 font-sans text-xs font-bold uppercase tracking-tight text-muted-foreground drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                    {l}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <AwardWinners />
      </div>

      <section className="mx-auto max-w-[1600px] px-5 py-8 sm:py-12 md:px-10 md:py-24">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-8 md:mb-10">
          <h2 className="font-display text-4xl md:text-5xl">Dispatch</h2>
          <Link
            to="/news"
            className="font-sans text-xs font-bold uppercase tracking-tight hover:underline hover:text-neon-ink"
          >
            All news →
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {news.slice(0, 3).map((n, i) => {
            const linkedFilm = n.filmSlug ? getFilm(n.filmSlug) : undefined;
            // Link Dispatch to the film's Hero Carousel Banner (Slot 2) or Still (Slot 3) so 16:9 cards are widescreen
            const dispatchImage = linkedFilm?.banner || linkedFilm?.still || n.image;
            return (
              <Reveal key={n.id} delay={i * 0.1}>
                <Link to={`/news/${n.id}`} className="group block">
                  <div className="relative aspect-video overflow-hidden rounded-2xl bg-neutral-950 flex items-center justify-center">
                    <SmartRailImage src={dispatchImage} alt={n.title} loading="lazy" fit="fill" />
                  </div>
                  <p className="mt-4 font-sans text-[11px] font-bold uppercase tracking-tight text-neon-ink">
                    {n.tag} — {n.date}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold group-hover:underline">{n.title}</h3>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
