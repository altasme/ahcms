import { ViteReactSSG } from "vite-react-ssg";
import type { RouteRecord } from "vite-react-ssg";
import "./index.css";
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

export const createRoot = ViteReactSSG({ routes });
