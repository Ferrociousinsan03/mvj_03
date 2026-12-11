import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { WorkspacePage } from "@/components/examguard/workspace-page";
import { demoWorkspace } from "@/lib/demo-data";
import { meta, sections } from "@/lib/examguard";
export const Route = createFileRoute("/preview/$section")({
  validateSearch: z.object({ q: z.string().optional() }),
  beforeLoad: ({ params }) => {
    if (!sections.some((s) => s.id === params.section)) throw notFound();
  },
  head: ({ params }) => meta(sections.find((s) => s.id === params.section)?.label ?? "Preview"),
  component: Preview,
});
function Preview() {
  const { section } = Route.useParams();
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <WorkspacePage
      data={demoWorkspace}
      demo
      section={section}
      q={q ?? ""}
      onSearch={(q) => navigate({ search: { q } })}
    />
  );
}
