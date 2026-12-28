import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import { config } from "../config/env.js";
import { connectDB, disconnectDB } from "../config/db.js";
import Admin from "../models/Admin.js";
import Award from "../models/Award.js";
import Category from "../models/Category.js";
import Film from "../models/Film.js";
import Media from "../models/Media.js";
import News from "../models/News.js";
import Navigation from "../models/Navigation.js";
import Gallery from "../models/Gallery.js";
import Setting from "../models/Setting.js";
import Subcategory from "../models/Subcategory.js";
import {
  awards,
  categories,
  films,
  gallery,
  navigation,
  news,
  settings,
  subcategories,
} from "./data.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendUploadsDir = path.resolve(__dirname, "../uploads");
const publicUploadsDir = path.resolve(__dirname, "../../public/uploads");

// Legacy placeholder items from earlier dev seeds that no longer belong to the studio slate.
const LEGACY_FILM_SLUGS = [
  "red-highway",
  "drown",
  "blood-moon-farm",
  "blue-hour",
  "afterbloom",
  "rooftop-summer",
  "porcelain",
];
const LEGACY_NEWS_IDS = [1, 2, 3, 4, 5];
const LEGACY_AWARD_IDS = [
  "critics-choice-golam",
  "sundance-drown",
  "cannes-red-highway",
  "tiff-red-highway",
  "venice-blue-hour",
  "fantastic-blood-moon",
  "berlinale-afterbloom",
  "sxsw-rooftop-summer",
];
const LEGACY_GALLERY_SLUGS = [
  "red-highway",
  "afterbloom",
  "blood-moon-farm",
  "the-glass-harbor",
  "neon-district",
  "quiet-orbit",
];

function resolveLocalUploadPath(url) {
  if (!url?.startsWith("/uploads/")) return null;
  const filename = path.basename(url);
  for (const dir of [backendUploadsDir, publicUploadsDir]) {
    const candidate = path.join(dir, filename);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return { filename, filePath: candidate };
    }
  }
  return null;
}

/** Collect all local /uploads media referenced by the seed data and register them in Media. */
async function syncSeedMedia() {
  const existing = await Media.find({ url: { $regex: "^/uploads/" } }, { _id: 1, url: 1 }).lean();
  const staleIds = existing.filter((doc) => !resolveLocalUploadPath(doc.url)).map((doc) => doc._id);
  if (staleIds.length > 0) {
    await Media.deleteMany({ _id: { $in: staleIds } });
  }

  const entries = new Map();
  const register = (url, kind, width = null, height = null) => {
    if (!url?.startsWith("/uploads/")) return;
    const prev = entries.get(url);
    entries.set(url, {
      kind: prev?.kind || kind,
      width: prev?.width ?? width ?? null,
      height: prev?.height ?? height ?? null,
    });
  };

  for (const film of films) {
    register(film.poster, "poster");
    register(film.banner, "banner");
    register(film.still, "still");
    register(film.comingSoonBanner, "coming-soon");
  }
  for (const article of news) {
    register(article.image, "news");
  }
  for (const set of gallery) {
    register(set.poster, "poster");
    for (const image of set.images || []) {
      register(image.url, "gallery", image.width ?? null, image.height ?? null);
    }
  }

  let synced = 0;
  for (const [url, meta] of entries) {
    const resolved = resolveLocalUploadPath(url);
    const filename = resolved?.filename || path.basename(url);
    const bytes = resolved ? fs.statSync(resolved.filePath).size : 0;
    const format = path.extname(filename).replace(/^\./, "").toLowerCase();
    await Media.findOneAndUpdate(
      { url },
      {
        $set: {
          url,
          publicId: filename,
          originalName: filename,
          bytes,
          width: meta.width,
          height: meta.height,
          format,
          kind: meta.kind,
          resourceType: "image",
        },
      },
      { upsert: true },
    );
    synced += 1;
  }
  return synced;
}

async function seed() {
  if (!config.mongoUri) {
    console.error(
      [
        "MONGODB_URI is not set.",
        "Copy .env.example to .env at the repo root and fill in MONGODB_URI,",
        "e.g. MONGODB_URI=mongodb://127.0.0.1:27017/fragrant-nature",
      ].join("\n"),
    );
    process.exit(1);
  }
  await connectDB();

  const categoryBySlug = new Map();
  for (const category of categories) {
    const doc = await Category.findOneAndUpdate(
      { slug: category.slug },
      { $set: category },
      { upsert: true, returnDocument: "after" },
    );
    categoryBySlug.set(category.slug, doc);
  }

  const subcategoryByName = new Map();
  const subcategoryBySlug = new Map();
  for (const subcategory of subcategories) {
    const parent = categoryBySlug.get(subcategory.categorySlug);
    const { categorySlug, ...fields } = subcategory;
    const doc = await Subcategory.findOneAndUpdate(
      { slug: subcategory.slug, category: parent._id },
      { $set: { ...fields, category: parent._id } },
      { upsert: true, returnDocument: "after" },
    );
    subcategoryByName.set(subcategory.name, doc);
    subcategoryBySlug.set(subcategory.slug, doc);
  }

  await Promise.all([
    Film.deleteMany({ slug: { $in: LEGACY_FILM_SLUGS } }),
    News.deleteMany({
      $or: [{ id: { $in: LEGACY_NEWS_IDS } }, { filmSlug: { $in: LEGACY_FILM_SLUGS } }],
    }),
    Award.deleteMany({
      $or: [{ id: { $in: LEGACY_AWARD_IDS } }, { filmSlug: { $in: LEGACY_FILM_SLUGS } }],
    }),
    Gallery.deleteMany({ filmSlug: { $in: LEGACY_GALLERY_SLUGS } }),
  ]);

  // `GET /api/films` sorts by `{ createdAt: -1, _id: -1 }`, so assign descending
  // seed timestamps to match the catalogue order in `src/lib/films.ts`.
  const seedEpoch = Date.now();
  for (const [index, film] of films.entries()) {
    const { categorySlug = "feature-films", subcategorySlugs, ...filmFields } = film;
    const category = categoryBySlug.get(categorySlug) || categoryBySlug.get("feature-films");
    const matchedSubcategories = Array.isArray(subcategorySlugs)
      ? subcategorySlugs.map((slug) => subcategoryBySlug.get(slug)?._id).filter(Boolean)
      : subcategoryByName.get(film.genre)
        ? [subcategoryByName.get(film.genre)._id]
        : [];
    await Film.findOneAndUpdate(
      { slug: film.slug },
      {
        $set: {
          ...filmFields,
          category: category._id,
          subcategories: matchedSubcategories,
          featured: film.featured ?? index < 4,
          screenRequest: film.screenRequest ?? true,
          order: film.order ?? index,
        },
      },
      { upsert: true },
    );
    await Film.collection.updateOne(
      { slug: film.slug },
      { $set: { createdAt: new Date(seedEpoch - index * 1000) } },
    );
  }

  for (const article of news) {
    await News.findOneAndUpdate(
      { id: article.id },
      { $set: { ...article, published: true } },
      { upsert: true },
    );
  }

  for (const award of awards) {
    await Award.findOneAndUpdate({ id: award.id }, { $set: award }, { upsert: true });
  }

  for (const [key, value] of Object.entries(settings)) {
    await Setting.findOneAndUpdate({ key }, { $set: { key, value } }, { upsert: true });
  }

  for (const set of gallery) {
    await Gallery.findOneAndUpdate({ filmSlug: set.filmSlug }, { $set: set }, { upsert: true });
  }

  const mediaSynced = await syncSeedMedia();

  // The menu is admin-owned after first boot: seed the defaults only when the
  // collection is empty, so renames/hides/reorders survive a re-seed.
  let navigationSeeded = 0;
  if ((await Navigation.countDocuments()) === 0) {
    await Navigation.insertMany(navigation);
    navigationSeeded = navigation.length;
  } else {
    // Populate About with News subcategory if it has none yet
    await Navigation.updateOne(
      { to: "/about", "subcategories.0": { $exists: false } },
      {
        $set: {
          subcategories: [
            {
              label: "News",
              to: "/news",
              description: "Festival honors, press announcements, and studio updates",
            },
          ],
        },
      },
    );
  }

  // Re-hash on every run so the .env password always wins over a manually changed one.
  const email = config.adminEmail.toLowerCase();
  const passwordHash = await bcrypt.hash(config.adminPassword, 10);
  await Admin.findOneAndUpdate(
    { email },
    { $set: { name: "Admin", email, passwordHash, role: "admin" } },
    { upsert: true },
  );

  console.log("Seed complete (idempotent upserts):");
  console.log(
    `  ${categories.length} categories, ${subcategories.length} subcategories, ` +
      `${films.length} films, ${news.length} news, ${awards.length} awards, ` +
      `${gallery.length} galleries, ${mediaSynced} media files, ${Object.keys(settings).length} settings` +
      (navigationSeeded ? `, ${navigationSeeded} menu items` : " (menu kept as edited)"),
  );
  console.log(`  Admin login → email: ${email}  password: ${config.adminPassword}`);

  await disconnectDB();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
