import { NOT_FOUND, SEO } from "../content/site";
import { CTA } from "../lib/cta";
import { Seo } from "../lib/seo";
import { Button } from "../components/ui/Button";

export default function NotFound() {
  return (
    <section className="section">
      <Seo title={SEO.notFound.title} description={SEO.notFound.description} path="/404" noindex />
      <div className="wrap max-w-2xl text-center">
        <h1>{NOT_FOUND.title}</h1>
        <p className="lead mt-4">{NOT_FOUND.text}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button to={CTA.programs.route} variant="secondary">{CTA.programs.label}</Button>
          <Button to={CTA.inquire.route}>{CTA.inquire.label}</Button>
        </div>
      </div>
    </section>
  );
}
