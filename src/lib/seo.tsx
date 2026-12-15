import { Head } from "vite-react-ssg";
import { ORG, SEO, CONTACT } from "../content/site";

export function orgJsonLd() {
  const a = CONTACT.address;
  return {
    "@context": "https://schema.org", "@type": "EducationalOrganization",
    name: ORG.name, url: SEO.siteUrl, telephone: CONTACT.telephoneE164,
    ...(CONTACT.emailConfirmed ? { email: CONTACT.email } : {}),
    ...(ORG.founded ? { foundingDate: ORG.founded } : {}),
    ...(ORG.legalName ? { legalName: ORG.legalName } : {}),
    ...(ORG.logo ? { logo: `${SEO.siteUrl}/logo.png` } : {}),
    ...(CONTACT.facebookUrl ? { sameAs: [CONTACT.facebookUrl] } : {}),
    address: { "@type": "PostalAddress", streetAddress: `${a.line1}, ${a.line2}`, addressLocality: a.locality, addressRegion: a.region, addressCountry: a.country },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: SEO.siteUrl + it.path })),
  };
}

export function Seo({ title, description, path, jsonLd = [], noindex }: { title: string; description: string; path: string; jsonLd?: object[]; noindex?: boolean }) {
  const url = SEO.siteUrl + (path === "/" ? "" : path);
  const og = SEO.siteUrl + SEO.defaultOgImage;
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex" />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={ORG.name} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={og} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={og} />
      {jsonLd.map((j, i) => <script key={i} type="application/ld+json">{JSON.stringify(j)}</script>)}
    </Head>
  );
}
