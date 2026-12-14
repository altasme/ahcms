import { Link } from "react-router-dom";
import { NAV } from "../../content/site";

export function Breadcrumbs({ items }: { items: { name: string; to?: string }[] }) {
  return (
    <nav aria-label={NAV.breadcrumbLabel} className="text-[14px]">
      <ol className="flex flex-wrap items-center gap-x-2">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-2">
            {it.to ? <Link to={it.to} className="inline-flex min-h-[44px] min-w-[44px] items-center">{it.name}</Link> : <span aria-current="page" className="text-muted-strong">{it.name}</span>}
            {i < items.length - 1 && <span aria-hidden="true" className="text-muted">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
