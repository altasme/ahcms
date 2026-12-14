import { useEffect } from "react";
import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { NAV } from "./content/site";
import { UtilityBar } from "./components/layout/UtilityBar";
import { Header } from "./components/layout/Header";
import { Footer } from "./components/layout/Footer";
import { MobileActionBar } from "./components/layout/MobileActionBar";
import { BackToTop } from "./components/layout/BackToTop";
import { installClickTracking } from "./lib/analytics";
import { useReveal } from "./lib/useReveal";

export function Layout() {
  const { pathname, hash } = useLocation();
  useEffect(() => { installClickTracking(); }, []);
  useReveal();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView(); (el as HTMLElement).focus?.({ preventScroll: true }); return; }
    }
  }, [pathname, hash]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded focus:bg-white focus:px-4 focus:py-3 focus:font-semibold">{NAV.skip}</a>
      <UtilityBar />
      <Header />
      <main id="main" tabIndex={-1}><Outlet /></main>
      <Footer />
      <MobileActionBar />
      <BackToTop />
      <ScrollRestoration />
    </>
  );
}
