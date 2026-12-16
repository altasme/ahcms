import { ExternalLink } from "lucide-react";
import { Card, PageHeader } from "../ui";
import { Text, ObjList } from "../fields";
import { useStore } from "../store";

export function BranchesPage() {
  const { get } = useStore();
  const list: { name: string; url: string }[] = get("contact.branches") ?? [];
  return (
    <>
      <PageHeader title="Branches" text="Each branch appears on the Contact page under 'Find your nearest branch', and links to its own Facebook page." />
      <Card title={`${list.length} ${list.length === 1 ? "branch" : "branches"}`} text="Use the arrows to change the order they appear in.">
        <ObjList hideLabel path="contact.branches" addLabel="Add a branch" startOpen make={() => ({ name: "", url: "" })} summary={(b) => b.name}>
          {(p, item) => (
            <>
              <Text path={[...p, "name"]} label="Branch name" placeholder="Cebu" />
              <Text path={[...p, "url"]} label="Facebook page link" type="url" placeholder="https://www.facebook.com/..." />
              {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-tape"><ExternalLink size={14} />Test this link</a>}
            </>
          )}
        </ObjList>
      </Card>
    </>
  );
}
