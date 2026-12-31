import { Loader2, LogOut, ExternalLink } from "lucide-react";
import { NavLink, Navigate, Route, Routes } from "react-router";

import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import siteLogo from "@/assets/logo.png";
import { AdminAuth, useAdminAuth } from "@/pages/admin/auth";
import { AdminLoginPage } from "@/pages/admin/login";
import { DashboardSection } from "@/pages/admin/dashboard";
import { FilmsSection } from "@/pages/admin/films";
import { CategoriesSection } from "@/pages/admin/categories";
import { GallerySection } from "@/pages/admin/gallery";
import { NavigationSection } from "@/pages/admin/navigation";
import { NewsSection } from "@/pages/admin/news";
import { AwardsSection } from "@/pages/admin/awards";
import { SettingsSection } from "@/pages/admin/settings";

const NAV: { to: string; label: string; end: boolean }[] = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/films", label: "Films", end: false },
  { to: "/admin/categories", label: "Categories", end: false },
  { to: "/admin/gallery", label: "Gallery", end: false },
  { to: "/admin/navigation", label: "Navigation", end: false },
  { to: "/admin/news", label: "News", end: false },
  { to: "/admin/awards", label: "Awards", end: false },
  { to: "/admin/settings", label: "Settings", end: false },
];

function AdminShell() {
  const { admin, signOut } = useAdminAuth();

  return (
    <div className="admin-shell dark min-h-screen bg-black text-foreground">
      <Toaster position="top-center" richColors closeButton theme="dark" />

      {/* Black sidebar inheriting the .admin-shell palette. */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-border bg-black text-foreground lg:flex">
        <div className="flex flex-col gap-3.5 border-b border-border px-6 py-6">
          <img
            src={siteLogo}
            alt="Fragrant Nature Film Creations"
            className="h-auto w-56 drop-shadow-[0_2px_12px_rgba(255,255,255,0.18)]"
          />
          <p className="font-sans text-xs uppercase tracking-widest text-foreground/80 font-bold">
            Studio Admin
          </p>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto bg-black p-4">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block rounded-md border px-4 py-3 font-sans text-sm font-bold uppercase tracking-wide transition-colors ${
                  isActive
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-transparent text-muted-foreground hover:border-border hover:bg-card hover:text-foreground"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-2 border-t border-border bg-black p-4">
          <NavLink
            to="/"
            className="flex items-center gap-2 px-4 py-2.5 font-sans text-xs font-bold uppercase tracking-wide text-muted-foreground hover:text-foreground"
          >
            <ExternalLink className="h-4 w-4" /> View site
          </NavLink>
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full justify-start rounded-md border-input bg-secondary font-sans text-xs font-bold uppercase tracking-wide"
            onClick={signOut}
          >
            <LogOut className="h-4 w-4" /> {admin ? admin.name : "Sign out"}
          </Button>
        </div>
      </aside>

      {/* Compact header for phones/tablets: the same nav, scrollable. */}
      <header className="sticky top-0 z-30 border-b border-border bg-black text-foreground lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <img src={siteLogo} alt="Fragrant Nature Film Creations" className="h-auto w-40" />
          <div className="flex items-center gap-4">
            <NavLink
              to="/"
              className="font-sans text-xs font-bold uppercase tracking-wide text-muted-foreground hover:text-foreground"
            >
              Site
            </NavLink>
            <button
              type="button"
              onClick={signOut}
              className="font-sans text-xs font-bold uppercase tracking-wide text-muted-foreground hover:text-foreground"
            >
              Sign out
            </button>
          </div>
        </div>
        <nav className="no-scrollbar flex gap-1.5 overflow-x-auto bg-black px-3 pb-2.5">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-md border px-3.5 py-2 font-sans text-xs font-bold uppercase tracking-wide ${
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="px-4 py-6 sm:px-5 sm:py-8 lg:pr-10 lg:pl-[20rem]">
        <div className="mx-auto max-w-6xl">
          <Routes>
            <Route index element={<DashboardSection />} />
            <Route path="films/*" element={<FilmsSection />} />
            <Route path="films" element={<FilmsSection />} />
            <Route path="categories/*" element={<CategoriesSection />} />
            <Route path="categories" element={<CategoriesSection />} />
            <Route path="category/*" element={<Navigate to="/admin/categories" replace />} />
            <Route path="category" element={<Navigate to="/admin/categories" replace />} />
            <Route
              path="create-category"
              element={<Navigate to="/admin/categories?create=true" replace />}
            />
            <Route path="gallery/*" element={<GallerySection />} />
            <Route path="gallery" element={<GallerySection />} />
            <Route
              path="subcategories/*"
              element={<Navigate to="/admin/categories?tab=subcategories" replace />}
            />
            <Route
              path="subcategories"
              element={<Navigate to="/admin/categories?tab=subcategories" replace />}
            />
            <Route path="navigation/*" element={<NavigationSection />} />
            <Route path="navigation" element={<NavigationSection />} />
            <Route path="news/*" element={<NewsSection />} />
            <Route path="news" element={<NewsSection />} />
            <Route path="awards/*" element={<AwardsSection />} />
            <Route path="awards" element={<AwardsSection />} />
            <Route path="media" element={<Navigate to="/admin" replace />} />
            <Route path="settings" element={<SettingsSection />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function Gate() {
  const { admin, checking, offline } = useAdminAuth();

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <Loader2 className="h-6 w-6 animate-spin text-neon-ink" />
      </div>
    );
  }

  if (offline) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center bg-background text-foreground">
        <p className="font-display text-4xl uppercase">API offline</p>
        <p className="max-w-md font-sans text-sm text-muted-foreground">{offline}</p>
        <p className="max-w-md font-sans text-xs text-muted-foreground">
          Start it with <code className="text-neon-ink">npm run backend</code>, then run{" "}
          <code className="text-neon-ink">npm run seed</code> once to load the catalogue.
        </p>
        <Button type="button" className="rounded-md" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  return admin ? <AdminShell /> : <AdminLoginPage />;
}

/** Route element for `/admin/*` — auth gate around the panel. */
export function AdminArea() {
  return (
    <AdminAuth>
      <Gate />
    </AdminAuth>
  );
}
