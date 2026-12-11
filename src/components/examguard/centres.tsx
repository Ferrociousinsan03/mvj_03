import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Building2, Lock, Send, UserPlus, Unlock, Fingerprint } from "lucide-react";
import { toast } from "sonner";
import { centreCommand, getCentres, openCentrePaper, type CentreCommand } from "@/lib/centres.functions";
import type { Workspace } from "@/lib/examguard";

const sampleCentres = [
  { id: "s1", name: "Main Campus Hall A", code: "NB-01", city: "Bengaluru", staff: 2, papers: 2 },
  { id: "s2", name: "City Test Centre", code: "NB-02", city: "Mysuru", staff: 1, papers: 1 },
];

const when = (v: string | null) =>
  v ? new Date(v).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "Not scheduled";

export function Centres({ data, demo }: { data: Workspace; demo: boolean }) {
  if (demo)
    return (
      <div className="record-list">
        <div className="form-note">Sample centres. Sign in to register your own exam centres.</div>
        {sampleCentres.map((c) => (
          <div className="record-card" key={c.id}>
            <div className="record-top">
              <div>
                <h3>{c.name}</h3>
                <p className="record-meta">{c.code} · {c.city} · {c.staff} centre staff · {c.papers} papers assigned</p>
              </div>
              <Building2 size={20} />
            </div>
          </div>
        ))}
        <Link to="/auth" className="primary-button">Open your workspace</Link>
      </div>
    );
  return <LiveCentres data={data} />;
}

function LiveCentres({ data }: { data: Workspace }) {
  const qc = useQueryClient();
  const load = useServerFn(getCentres);
  const cmd = useServerFn(centreCommand);
  const open = useServerFn(openCentrePaper);
  const centres = useQuery({ queryKey: ["centres"], queryFn: () => load() });
  const [opened, setOpened] = useState<Awaited<ReturnType<typeof open>> | null>(null);
  const mutation = useMutation({
    mutationFn: (d: CentreCommand) => cmd({ data: d }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["centres"] });
      await qc.invalidateQueries({ queryKey: ["workspace"] });
      toast.success("Centres updated");
    },
    onError: (e) => toast.error(e.message),
  });
  const opening = useMutation({
    mutationFn: (id: string) => open({ data: { id } }),
    onSuccess: setOpened,
    onError: (e) => toast.error(e.message),
  });
  const adminOf = data.roles.find(
    (r) => r.user_id === data.userId && (r.role === "institution_admin" || r.role === "super_admin"),
  );
  const institution = adminOf?.institution_id ?? data.institutions[0]?.id;
  if (centres.isPending) return <div className="empty-state">Loading exam centres…</div>;
  if (centres.error) return <div className="empty-state">Exam centres couldn’t load. {centres.error.message}</div>;
  const c = centres.data;
  const scheduled = data.papers.filter((p) => p.scheduled_at && p.institution_id === institution);

  function submit(e: FormEvent<HTMLFormElement>, build: (f: FormData) => CentreCommand | null) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = build(new FormData(form));
    if (d) mutation.mutate(d, { onSuccess: () => form.reset() });
  }

  return (
    <div className="record-list">
      {c.assignments.length > 0 && (
        <div className="panel">
          <div className="panel-heading"><h2>Papers assigned to your centre</h2></div>
          {c.assignments.map((a) => {
            const locked = !a.current || !a.scheduled_at || new Date(a.scheduled_at).getTime() > Date.now();
            return (
              <div className="attention-item" key={a.distribution_id}>
                <span className="attention-icon mint">{locked ? <Lock size={18} /> : <Unlock size={18} />}</span>
                <div>
                  <strong>{a.title} · v{a.version}</strong>
                  <p>{a.centre_name} · {a.subject}</p>
                  <p>{!a.current ? "Revised after distribution — waiting for the new approved version" : `Release: ${when(a.scheduled_at)}`}</p>
                </div>
                <button className="secondary-button" disabled={locked || opening.isPending} onClick={() => opening.mutate(a.distribution_id)}>
                  {locked ? "Locked" : "Open paper"}
                </button>
              </div>
            );
          })}
        </div>
      )}
      {opened && (
        <div className="panel">
          <div className="panel-heading"><h2>{opened.title} · Version {opened.version}</h2></div>
          <p className="form-note"><Fingerprint size={14} className="inline" /> SHA-256 integrity fingerprint: <code className="hash-output">{opened.sha256}</code></p>
          <ol className="detail-questions mt-4">
            {opened.content.map((q, i) => (
              <li key={i}>{q.body}<small className="block text-muted-foreground">{q.topic} · {q.marks} marks</small></li>
            ))}
          </ol>
        </div>
      )}
      {adminOf && institution && (
        <>
          <form className="panel form-grid" onSubmit={(e) => submit(e, (f) => ({
            action: "create", institution,
            name: String(f.get("name") ?? ""), code: String(f.get("code") ?? ""), city: String(f.get("city") ?? ""),
          }))}>
            <h2 className="span-two text-lg font-semibold">Register an exam centre</h2>
            <label className="field">Centre name<input name="name" required minLength={2} maxLength={120} placeholder="e.g. Main Campus Hall A" /></label>
            <label className="field">Centre code<input name="code" required minLength={2} maxLength={30} placeholder="e.g. AIT-01" /></label>
            <label className="field span-two">City<input name="city" maxLength={120} placeholder="e.g. Bengaluru" /></label>
            <div className="span-two"><button className="primary-button" disabled={mutation.isPending}><Building2 size={16} /> Add centre</button></div>
          </form>
          {c.centres.map((centre) => {
            const staff = c.members.filter((m) => m.centre_id === centre.id);
            const sent = c.distributions.filter((d) => d.centre_id === centre.id);
            return (
              <div className="record-card" key={centre.id}>
                <div className="record-top">
                  <div>
                    <h3>{centre.name}</h3>
                    <p className="record-meta">{centre.code}{centre.city ? ` · ${centre.city}` : ""} · {staff.length} centre staff · {sent.length} papers assigned</p>
                  </div>
                  <Building2 size={20} />
                </div>
                {sent.map((d) => {
                  const p = data.papers.find((x) => x.id === d.paper_id);
                  return <p className="record-meta" key={d.id}>📄 {p?.title ?? "Paper"} · v{d.version}{p && p.version !== d.version ? " (revised — resend new version)" : ` · opens ${when(p?.scheduled_at ?? null)}`}</p>;
                })}
                <form className="form-grid mt-3" onSubmit={(e) => submit(e, (f) => ({ action: "member", centre: centre.id, user: String(f.get("user") ?? "").trim() }))}>
                  <label className="field span-two">Add centre staff (account ID)<input name="user" required pattern="[0-9a-fA-F-]{36}" placeholder="Account ID from the person’s Settings page" /></label>
                  <div className="span-two"><button className="secondary-button" disabled={mutation.isPending}><UserPlus size={14} /> Add staff</button></div>
                </form>
              </div>
            );
          })}
          <form className="panel form-grid" onSubmit={(e) => submit(e, (f) => {
            const ids = f.getAll("centres").map(String);
            if (!ids.length) { toast.error("Choose at least one centre"); return null; }
            return { action: "distribute", paper: String(f.get("paper") ?? ""), centres: ids };
          })}>
            <h2 className="span-two text-lg font-semibold">Send a scheduled paper to centres</h2>
            <p className="form-note span-two">Only approved, scheduled papers can be sent. Centres can open them only after the release time, and a revision locks them again until the new version is approved and resent.</p>
            {scheduled.length && c.centres.length ? (
              <>
                <label className="field span-two">Paper
                  <select name="paper" required>
                    {scheduled.map((p) => <option key={p.id} value={p.id}>{p.title} · v{p.version} · {when(p.scheduled_at)}</option>)}
                  </select>
                </label>
                <fieldset className="field span-two">Centres
                  {c.centres.map((centre) => (
                    <label key={centre.id} className="centre-choice"><input type="checkbox" name="centres" value={centre.id} /><span>{centre.name} ({centre.code})</span></label>
                  ))}
                </fieldset>
                <div className="span-two"><button className="primary-button" disabled={mutation.isPending}><Send size={16} /> Send to centres</button></div>
              </>
            ) : (
              <p className="quiet-message span-two">{c.centres.length ? "No scheduled papers yet. Schedule an approved paper first." : "Add a centre first."}</p>
            )}
          </form>
        </>
      )}
      {!adminOf && !c.assignments.length && (
        <div className="panel empty-state"><Building2 size={32} /><h3>No papers assigned to your centre yet</h3></div>
      )}
    </div>
  );
}
