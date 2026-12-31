import { Link, useParams } from "react-router";
import { motion } from "framer-motion";
import { useState } from "react";

import { useFilmBySlug, useFilms } from "@/lib/content";
import { toHeroCleanSrc, type Film } from "@/lib/films";
import { usePageMeta } from "@/lib/use-page-meta";
import {
  FilmCard,
  PlayButton,
  Reveal,
  ScreenRequestButton,
  TrailerModal,
  useImageRatio,
} from "@/components/site";

function FilmHeroArtwork({ film }: { film: Film }) {
  const desktopSrc = toHeroCleanSrc(film.banner || film.poster);
  const mobileSrc = toHeroCleanSrc(film.poster || film.banner);
  const { isPortrait } = useImageRatio(desktopSrc);

  return (
    <>
      <picture className="pointer-events-none select-none">
        {desktopSrc && <source media="(min-width: 768px)" srcSet={desktopSrc} />}
        <img
          src={mobileSrc}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center scale-110 blur-3xl opacity-35"
        />
      </picture>
      {/* Main hero image: portrait poster full-screen on mobile, widescreen banner full-screen on desktop */}
      <picture className="select-none">
        {desktopSrc && <source media="(min-width: 768px)" srcSet={desktopSrc} />}
        <motion.img
          key={film.slug}
          src={mobileSrc}
          alt={film.title}
          fetchPriority="high"
          decoding="async"
          initial={{ scale: 1.05, filter: "blur(10px)" }}
          animate={{ scale: 1.0, filter: "blur(0px)" }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute inset-0 h-full w-full z-[1] select-none object-cover object-center ${
            isPortrait ? "md:object-contain md:object-right md:pr-16 lg:pr-28" : "md:object-fill"
          }`}
        />
      </picture>
    </>
  );
}

function FilmNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-5 text-center">
      <p className="font-display text-6xl">Cut!</p>
      <Link
        to="/films"
        className="font-sans text-xs font-bold uppercase tracking-tight text-neon-ink"
      >
        Back to movies
      </Link>
    </div>
  );
}

export function FilmPage() {
  const { slug } = useParams();
  const film = useFilmBySlug(slug);
  const films = useFilms();
  const [open, setOpen] = useState(false);

  const heroImageSrc = toHeroCleanSrc(film?.banner || film?.poster);
  const { ratio: heroRatio, isPortrait: heroIsPortrait } = useImageRatio(heroImageSrc);
  const isWideBanner = Boolean(film?.banner && heroRatio && heroRatio > 1.8 && !heroIsPortrait);

  usePageMeta(
    film
      ? { title: `${film.title} — Fragrant Nature`, description: film.synopsis }
      : { title: "Movie not found — Fragrant Nature" },
  );

  if (!film) return <FilmNotFound />;

  const more = films.filter((f) => f.slug !== film.slug).slice(0, 3);
  return (
    <>
      <section className="theme-dark">
        <div className="relative h-[100svh] w-full overflow-hidden bg-background text-foreground">
          <FilmHeroArtwork film={film} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2] img-shade"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] img-shade" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[55%] bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
          <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-black/75 via-black/35 to-transparent md:from-scrim/60 md:via-scrim/25 md:to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-end px-5 pb-12 pt-24 sm:px-6 sm:pb-14 md:px-10">
            <p className="font-sans text-[11px] sm:text-xs font-bold uppercase tracking-tight text-neon-ink drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              {film.genre} · {film.year} · {film.runtime} · {film.rating}
            </p>
            {(film.category || (film.subcategories?.length ?? 0) > 0) && (
              <div className="mt-2 sm:mt-3 flex flex-wrap gap-1.5 sm:gap-2">
                {film.category && (
                  <Link
                    to={`/films?category=${encodeURIComponent(film.category.slug)}`}
                    className="rounded-full border border-white/40 px-2.5 py-0.5 sm:px-3 sm:py-1 font-sans text-[10px] font-bold uppercase tracking-widest text-white/85 backdrop-blur transition-colors hover:border-neon hover:text-neon"
                  >
                    {film.category.name}
                  </Link>
                )}
                {film.subcategories?.map((sub) => (
                  <Link
                    key={sub._id}
                    to={`/films?subcategory=${encodeURIComponent(sub.slug)}`}
                    className="rounded-full border border-white/25 px-2.5 py-0.5 sm:px-3 sm:py-1 font-sans text-[10px] font-bold uppercase tracking-widest text-white/70 backdrop-blur transition-colors hover:border-neon hover:text-neon"
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            )}
            <h1 className="mt-3 sm:mt-4 overflow-hidden font-display text-[clamp(2.5rem,11vw,4.5rem)] text-white md:text-[clamp(4.5rem,10vw,10.5rem)] leading-[0.86] md:leading-[0.84] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
              <motion.span
                className="block"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {film.title}
              </motion.span>
            </h1>
            <p className="mt-2 line-clamp-2 sm:line-clamp-none text-base italic text-white/80 sm:text-xl md:text-2xl">
              "{film.tagline}"
            </p>
            <div className="mt-5 sm:mt-6 md:mt-8 flex flex-wrap items-center gap-4 sm:gap-6 md:gap-8">
              <PlayButton onClick={() => setOpen(true)} compact />
              <ScreenRequestButton film={film} compact />
              <span className="rounded-full border border-neon-ink/50 bg-black/40 px-4 py-1.5 sm:px-6 sm:py-3 font-sans text-[10px] sm:text-xs font-bold uppercase tracking-tight text-neon-ink backdrop-blur">
                {film.release}
              </span>
            </div>
          </div>
        </div>
      </section>
      <TrailerModal film={film} open={open} onClose={() => setOpen(false)} />

      <section className="mx-auto grid max-w-[1600px] gap-8 px-5 py-8 sm:py-12 md:grid-cols-12 md:gap-16 md:px-10 md:py-24">
        <Reveal className="md:col-span-7">
          <p className="font-sans text-xs font-bold uppercase tracking-tight text-neon-ink">
            Synopsis
          </p>
          <p className="mt-4 sm:mt-6 text-base leading-relaxed sm:text-xl md:text-2xl">
            {film.synopsis}
          </p>
        </Reveal>
        <Reveal delay={0.1} className="space-y-6 md:space-y-8 md:col-span-4 md:col-start-9">
          {[
            ["Directed by", film.director],
            ["Starring", film.cast.join(", ")],
            ["Runtime", film.runtime],
            ["Rated", film.rating],
          ].map(([k, v]) => (
            <div key={k} className="border-b border-border pb-4">
              <p className="font-sans text-xs font-bold uppercase tracking-tight text-muted-foreground">
                {k}
              </p>
              <p className="mt-1 text-xl font-semibold">{v}</p>
            </div>
          ))}
          <div className="flex flex-wrap gap-3">
            {film.laurels.map((l) => (
              <span
                key={l}
                className="rounded-full border border-border px-3.5 py-1.5 font-sans text-[11px] font-bold uppercase tracking-tight text-muted-foreground"
              >
                ✦ {l}
              </span>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1600px] px-5 pb-8 sm:pb-12 md:px-10 md:pb-24">
        <h2 className="mb-6 font-display text-3xl sm:text-4xl md:mb-10 md:text-6xl">
          More <span className="text-outline">to watch</span>
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {more.map((f, i) => (
            <FilmCard key={f.slug} film={f} index={i} aspect="aspect-video" />
          ))}
        </div>
      </section>
    </>
  );
}
