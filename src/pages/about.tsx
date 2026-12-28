import { Link } from "react-router";
import aboutStudioImage from "@/assets/about-studio.jpg";
import { useFilms, useNews } from "@/lib/content";
import { usePageMeta } from "@/lib/use-page-meta";
import { PageTitle, Reveal, SmartRailImage } from "@/components/site";

export function AboutPage() {
  usePageMeta({
    title: "About — Fragrant Nature",
    description: "Fragrant Nature is an independent studio championing fearless filmmakers.",
  });

  const films = useFilms();
  const news = useNews();

  return (
    <>
      <PageTitle eyebrow="Est. 2014 — Brooklyn" title="Made for" outline="the dark" />
      <div className="relative mx-5 aspect-[16/9] min-h-[180px] overflow-hidden rounded-2xl sm:aspect-[21/9] md:mx-10 bg-card">
        <img
          src={aboutStudioImage}
          alt="Fragrant Nature Film Creations twilight location production"
          className="kenburns h-full w-full object-cover object-center"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 img-shade" />
      </div>
      <section className="mx-auto grid max-w-[1600px] gap-6 px-5 py-8 sm:gap-10 sm:py-12 md:grid-cols-2 md:gap-16 md:px-10 md:py-24">
        <Reveal>
          <p className="font-display text-3xl md:text-5xl">
            Independent. Uncompromising. <span className="text-neon-ink">Loud.</span>
          </p>
        </Reveal>
        <Reveal
          delay={0.1}
          className="space-y-5 text-base text-muted-foreground sm:space-y-6 sm:text-lg"
        >
          <p>
            Fragrant Nature finds, finances and releases movies by filmmakers with something urgent
            to say. We back debuts as hard as we back legends.
          </p>
          <p>
            From midnight horror to festival-crowned drama, every release is built like an event —
            posters you want on your wall, trailers you watch twice, and theaters that stay full.
          </p>
        </Reveal>
      </section>
      <section className="mx-auto max-w-[1600px] px-5 pb-8 sm:pb-12 md:px-10 md:pb-24">
        <p className="mb-6 font-sans text-xs font-bold uppercase tracking-tight text-neon-ink md:mb-8">
          What we believe
        </p>
        {[
          "Cinema is a communal act",
          "Taste over trends",
          "Risk is the point",
          "Directors first",
        ].map((t, i) => (
          <Reveal key={t} delay={i * 0.05}>
            <div className="group flex items-baseline gap-4 border-b border-border py-4 sm:gap-6 sm:py-6">
              <span className="font-sans text-xs font-bold uppercase tracking-tight text-muted-foreground">
                0{i + 1}
              </span>
              <span className="font-display text-2xl text-outline transition-all duration-500 group-hover:text-neon-ink sm:text-4xl md:text-6xl">
                {t}
              </span>
            </div>
          </Reveal>
        ))}
        <div className="mt-8 grid grid-cols-3 gap-2 sm:mt-14 sm:grid-cols-4 md:mt-24 md:grid-cols-7">
          {films.map((f) => (
            <div
              key={f.slug}
              className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl bg-neutral-950 flex items-center justify-center"
            >
              <SmartRailImage
                src={f.poster || f.banner || f.still || ""}
                alt={f.title}
                loading="lazy"
                orientation="portrait"
                className="grayscale transition-all duration-500 hover:-translate-y-1 hover:grayscale-0"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Subcategory: News & Dispatches Desk */}
      <section className="mx-auto max-w-[1600px] border-t border-border px-5 py-8 sm:py-12 md:px-10 md:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-tight text-neon-ink">
              About Subcategory
            </p>
            <h2 className="mt-2 font-display text-4xl md:text-5xl">News & Dispatches</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Official festival honors, theatrical acquisitions, and studio dispatches.
            </p>
          </div>
          <Link
            to="/news"
            className="font-sans text-xs font-bold uppercase tracking-tight text-neon-ink hover:underline"
          >
            All news dispatches ({news.length}) →
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {news.slice(0, 3).map((n, i) => {
            const linkedFilm = n.filmSlug ? films.find((f) => f.slug === n.filmSlug) : undefined;
            const dispatchImage = linkedFilm?.banner || linkedFilm?.still || n.image;
            return (
              <Reveal key={n.id} delay={i * 0.08}>
                <Link to={`/news/${n.id}`} className="group block">
                  <div className="relative aspect-video overflow-hidden rounded-2xl bg-neutral-950 flex items-center justify-center">
                    <SmartRailImage
                      src={dispatchImage}
                      alt={n.title}
                      loading="lazy"
                      fit="fill"
                      className="transition-transform duration-700 group-hover:scale-110"
                    />
                  </div>
                  <p className="mt-4 font-sans text-[11px] font-bold uppercase tracking-tight text-neon-ink">
                    {n.tag} — {n.date}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold group-hover:underline">{n.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{n.excerpt}</p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
