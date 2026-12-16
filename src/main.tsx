import { ViteReactSSG } from "vite-react-ssg";
import type { RouteRecord } from "vite-react-ssg";
import "./index.css";
import { applyContentPatch } from "./content/apply";
import { Layout } from "./App";
import { getPrograms } from "./content/getContent";
import Home from "./pages/Home";
import About from "./pages/About";
import Programs from "./pages/Programs";
import ProgramDetail from "./pages/ProgramDetail";
import Gallery from "./pages/Gallery";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import NotFound from "./pages/NotFound";

export const routes: RouteRecord[] = [
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "about", Component: About },
      { path: "programs", Component: Programs },
      { path: "programs/:slug", Component: ProgramDetail, getStaticPaths: () => getPrograms().map((p) => `programs/${p.slug}`) },
      { path: "gallery", Component: Gallery },
      // Contact is lazy so react-hook-form and zod stay off other pages.
      { path: "contact", lazy: () => import("./pages/Contact") },
      { path: "privacy-policy", Component: PrivacyPolicy },
      { path: "404", Component: NotFound },
      { path: "*", Component: NotFound },
    ],
  },
];

// Published admin edits arrive as window.__AHMCS__ (injected by the Worker). Apply them before the first render,
// and render fresh instead of hydrating, because the prerendered HTML holds the original text.
if (typeof window !== "undefined" && (window as any).__AHMCS__) {
  applyContentPatch((window as any).__AHMCS__);
  document.querySelector("[data-server-rendered]")?.removeAttribute("data-server-rendered");
}

export const createRoot = ViteReactSSG({ routes });
