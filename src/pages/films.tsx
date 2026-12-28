import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { motion, AnimatePresence } from "framer-motion";

import { useCategories, useFilms, useSubcategories } from "@/lib/content";
import { usePageMeta } from "@/lib/use-page-meta";
import { FilmCard, PageTitle } from "@/components/site";

type Facet = { slug: string; name: string };

export function FilmsPage() {
  usePageMeta({
    title: "Movies — Fragrant Nature",
    description: "Browse the full Fragrant Nature catalog of independent movies.",
  });

  const films = useFilms();
  const categories = useCategories();
  const subcategories = useSubcategories();
  const [genre, setGenre] = useState("All");

  // Category/subcategory live in the URL so film pages can deep-link into a
  // facet (`/films?category=feature-films&subcategory=horror`).
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "all";
  const subcategory = params.get("subcategory") ?? "all";

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === "all" || value === "All") next.delete(key);
    else next.set(key, value);
    if (key === "category") next.delete("subcategory");
    setParams(next, { replace: true });
  };

  // The admin's taxonomy drives the filters when the API is up; the bundled
  // catalogue (no categories) falls back to plain genre chips.
  const useTaxonomy = categories.length > 0;

  const genreFacets: Facet[] = useMemo(
    () => Array.from(new Set(films.map((f) => f.genre))).map((name) => ({ slug: name, name })),
    [films],
  );

  const subFacets: Facet[] = useMemo(() => {
    if (useTaxonomy) {
      const normCat = category.toLowerCase();
      if (normCat === "all") return [];
      const scoped = subcategories.filter((s) => {
        const catSlug =
          typeof s.category === "object" ? s.category?.slug?.toLowerCase() : undefined;
        const catId = typeof s.category === "object" ? s.category?._id : s.category;
        return catSlug === normCat || catId === category;
      });
      return scoped.map((s) => ({ slug: s.slug, name: s.name }));
    }
    return [];
  }, [useTaxonomy, category, subcategories]);

  const list = useMemo(() => {
    return films.filter((f) => {
      if (useTaxonomy) {
        if (category !== "all") {
          const normCat = category.toLowerCase();
          const fCatSlug = f.category?.slug?.toLowerCase();
          const fCatId = f.category?._id;
          if (fCatSlug !== normCat && fCatId !== category) return false;

          if (subcategory !== "all") {
            const normSub = subcategory.toLowerCase();
            const hasSub = f.subcategories?.some((s) => {
              const sSlug = s.slug?.toLowerCase();
              const sId = s._id;
              return sSlug === normSub || sId === subcategory;
            });
            if (!hasSub) return false;
          }
        }
        return true;
      }
      return genre === "All" || f.genre === genre;
    });
  }, [films, useTaxonomy, category, subcategory, genre]);

  const facetChips: Facet[] = useTaxonomy
    ? [{ slug: "all", name: "All" }, ...categories.map((c) => ({ slug: c.slug, name: c.name }))]
    : [{ slug: "All", name: "All" }, ...genreFacets];

  const activeSub = useTaxonomy ? subcategory : genre;

  return (
    <>
      <PageTitle eyebrow={`${list.length} titles`} title="The" outline="Catalog" />
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="space-y-4 pb-10">
          <div className="flex flex-wrap gap-2">
            {facetChips.map((chip) => {
              const active = useTaxonomy ? category === chip.slug : genre === chip.name;
              return (
                <button
                  key={chip.slug}
                  type="button"
                  onClick={() =>
                    useTaxonomy ? setParam("category", chip.slug) : setGenre(chip.name)
                  }
                  aria-pressed={active}
                  className={`rounded-full border px-3.5 py-1.5 sm:px-5 sm:py-2 font-sans text-xs font-bold uppercase tracking-tight transition-colors ${
                    active
                      ? "border-neon bg-neon text-primary-foreground"
                      : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
                  }`}
                >
                  {chip.name}
                </button>
              );
            })}
          </div>

          {subFacets.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => (useTaxonomy ? setParam("subcategory", "all") : setGenre("All"))}
                aria-pressed={activeSub === (useTaxonomy ? "all" : "All")}
                className={`rounded-full border border-dashed px-4 py-1.5 font-sans text-[11px] font-bold uppercase tracking-widest transition-colors ${
                  activeSub === (useTaxonomy ? "all" : "All")
                    ? "border-foreground text-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                All {useTaxonomy ? "subcategories" : "genres"}
              </button>
              {subFacets.map((facet) => (
                <button
                  key={facet.slug}
                  type="button"
                  onClick={() =>
                    useTaxonomy ? setParam("subcategory", facet.slug) : setGenre(facet.slug)
                  }
                  aria-pressed={activeSub === facet.slug}
                  className={`rounded-full border px-4 py-1.5 font-sans text-[11px] font-bold uppercase tracking-widest transition-colors ${
                    activeSub === facet.slug
                      ? "border-neon-ink text-neon-ink"
                      : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
                  }`}
                >
                  {facet.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <motion.div
          layout
          className="grid grid-cols-2 items-stretch gap-3.5 pb-10 sm:gap-5 sm:pb-16 md:grid-cols-3 md:pb-24 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {list.map((f, i) => (
              <motion.div
                key={f.slug}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="h-full"
              >
                <FilmCard film={f} index={i} aspect="aspect-[3/4]" fit="cover" />
              </motion.div>
            ))}
          </AnimatePresence>
          {list.length > 0 && (
            <CatalogFillerCard
              count={list.length}
              isFiltered={
                useTaxonomy ? category !== "all" || subcategory !== "all" : genre !== "All"
              }
              onReset={() => {
                if (useTaxonomy) setParam("category", "all");
                else setGenre("All");
              }}
            />
          )}
        </motion.div>

        {list.length === 0 && (
          <p className="-mt-8 pb-24 font-sans text-sm uppercase tracking-widest text-muted-foreground">
            Nothing filed under this filter yet.
          </p>
        )}
      </div>
    </>
  );
}

/**
 * Computes responsive grid-column spans so a trailing filler card occupies
 * any leftover empty slots in 2-col (mobile), 3-col (md), and 4-col (lg) rows.
 */
function getFillerGridClasses(count: number): string {
  const rem2 = count % 2;
  const rem3 = count % 3;
  const rem4 = count % 4;

  const base = rem2 === 0 ? "hidden" : "flex col-span-1";
  const md =
    rem3 === 0 ? "md:hidden" : rem3 === 1 ? "md:flex md:col-span-2" : "md:flex md:col-span-1";
  const lg =
    rem4 === 0
      ? "lg:hidden"
      : rem4 === 1
        ? "lg:flex lg:col-span-3"
        : rem4 === 2
          ? "lg:flex lg:col-span-2"
          : "lg:flex lg:col-span-1";

  return `${base} ${md} ${lg}`;
}

function CatalogFillerCard({
  count,
  isFiltered,
  onReset,
}: {
  count: number;
  isFiltered: boolean;
  onReset: () => void;
}) {
  const gridClasses = getFillerGridClasses(count);

  return (
    <div
      className={`${gridClasses} relative min-w-0 self-stretch flex-col justify-between overflow-hidden rounded-2xl border border-neutral-800/80 bg-neutral-950 p-3.5 text-white shadow-sm sm:p-6 md:p-7`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-neon opacity-15 blur-3xl"
      />

      <div className="relative z-10 space-y-2 sm:space-y-3.5">
        <span className="block font-sans text-[9px] font-bold uppercase tracking-wider text-neon-ink sm:text-[11px]">
          {isFiltered ? "Filtered Selection" : "Studio Archive"}
        </span>

        <p className="font-display text-lg uppercase leading-tight text-white sm:text-2xl xl:text-3xl">
          Stories built to outlive the screen.
        </p>

        <p className="line-clamp-2 font-sans text-[10px] leading-snug text-neutral-300 sm:line-clamp-none sm:text-xs sm:leading-relaxed md:text-sm">
          Explore production stills from every release, discover our upcoming slate, or connect with
          our distribution desk for theatrical and festival screenings.
        </p>
      </div>

      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 sm:mt-5 sm:gap-3 sm:pt-4">
        {isFiltered ? (
          <button
            type="button"
            onClick={onReset}
            className="font-sans text-[10px] font-bold uppercase tracking-wider text-neutral-300 underline-offset-4 hover:text-white hover:underline sm:text-xs"
          >
            All Films
          </button>
        ) : (
          <Link
            to="/contact"
            className="hidden font-sans text-xs font-bold uppercase tracking-wider text-neutral-300 underline-offset-4 hover:text-white hover:underline sm:inline-block"
          >
            Screen Request
          </Link>
        )}

        <Link
          to="/gallery"
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-neon-ink px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-wider text-black transition-opacity hover:opacity-90 sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
        >
          View Gallery →
        </Link>
      </div>
    </div>
  );
}
