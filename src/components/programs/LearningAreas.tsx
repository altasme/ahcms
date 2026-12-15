import { Icon } from "../ui/Icon";
export function LearningAreas({ items }: { items: string[] }) {
  return (
    <ul data-reveal-stagger className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {items.map((a) => (
        <li key={a} className="flex items-start gap-3"><Icon name="check" size={22} className="mt-1 shrink-0 text-tape" /><span>{a}</span></li>
      ))}
    </ul>
  );
}
