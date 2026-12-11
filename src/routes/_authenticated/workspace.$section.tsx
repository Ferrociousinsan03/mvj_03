import {
  createFileRoute,
  notFound,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { WorkspacePage } from "@/components/examguard/workspace-page";
import { workspaceOptions } from "@/lib/workspace-query";
import { meta, sections } from "@/lib/examguard";
export const Route = createFileRoute("/_authenticated/workspace/$section")({
  validateSearch: z.object({ q: z.string().optional() }),
  beforeLoad: ({ params }) => {
    if (!sections.some((s) => s.id === params.section)) throw notFound();
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceOptions()),
  head: ({ params }) => meta(sections.find((s) => s.id === params.section)?.label ?? "Workspace"),
  component: WorkspaceRoute,
  pendingComponent: () => <div className="empty-state">Loading your secure workspace…</div>,
  errorComponent: WorkspaceError,
  notFoundComponent: () => <div className="empty-state">Workspace section not found.</div>,
});
function WorkspaceRoute() {
  const { section } = Route.useParams();
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(workspaceOptions());
  return (
    <WorkspacePage
      data={data}
      section={section}
      q={q ?? ""}
      onSearch={(q) => navigate({ search: { q } })}
    />
  );
}

function WorkspaceError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="empty-state">
      <h1>Your workspace couldn’t load</h1>
      <p>{error instanceof Error ? error.message : "Please try again."}</p>
      <button
        className="secondary-button"
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        Try again
      </button>
    </div>
  );
}
