import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { ScanSearch, ShieldCheck, ArrowLeft, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import type { Workspace } from "@/lib/examguard";
import { assessmentLabels, reportSchema } from "@/lib/investigation";
import { getInvestigations, getInvestigation, investigate, reviewInvestigation } from "@/lib/investigation.functions";
export function Investigations({ data, demo }: { data: Workspace; demo: boolean }) {
  const [selected, setSelected] = useState("");
  const [creating, setCreating] = useState(false);
  const [consent, setConsent] = useState(false);
  const [institutionChoice, setInstitutionChoice] = useState("");
  const client = useQueryClient();
  const listFn = useServerFn(getInvestigations), detailFn = useServerFn(getInvestigation);
  const analyze = useServerFn(investigate), review = useServerFn(reviewInvestigation);
  const authorized = data.roles.some(r => r.user_id === data.userId && ["super_admin", "institution_admin", "investigator"].includes(r.role));
  const allowedInstitutions = data.institutions.filter(i => data.roles.some(r => r.user_id === data.userId && (r.role === "super_admin" || (r.institution_id === i.id && ["institution_admin", "investigator"].includes(r.role)))));
  const currentInstitution = allowedInstitutions.some(i => i.id === institutionChoice) ? institutionChoice : allowedInstitutions[0]?.id ?? "";
  const list = useQuery({ queryKey: ["investigations"], queryFn: () => listFn(), enabled: !demo && authorized });
  const detail = useQuery({ queryKey: ["investigation", selected], queryFn: () => detailFn({ data: { id: selected } }), enabled: !!selected && !demo });
  const mutation = useMutation({ mutationFn: analyze, onSuccess: async result => {
    setSelected(result.id); setCreating(false); setConsent(false);
    await client.invalidateQueries({ queryKey: ["investigations"] });
    await client.invalidateQueries({ queryKey: ["workspace"] });
    if (result.error) toast.error("Analysis did not complete. Open the case for details.");
    else toast.success("AI findings saved for human review");
  } });
  const reviewMutation = useMutation({ mutationFn: review, onSuccess: async () => {
    await client.invalidateQueries({ queryKey: ["investigation", selected] });
    await client.invalidateQueries({ queryKey: ["investigations"] });
    await client.invalidateQueries({ queryKey: ["workspace"] });
    toast.success("Human review saved");
  } });
  const caseData = detail.data;
  const parsed = reportSchema.safeParse(caseData?.report);
  const report = parsed.success ? parsed.data : null;
  if (demo) return <div className="panel verification-form"><ScanSearch size={34} className="text-primary" /><h2 className="text-xl font-semibold">AI integrity investigations</h2><p>Submit an examination concern and text evidence, optionally compare one paper, then review explained AI findings and record your own decision.</p><p className="form-note">This is a sample workspace. No analysis runs here. Live cases are private to authorized administrators and investigators. Findings are leads, not proof of misconduct.</p><Link to="/auth" className="primary-button">Sign in to investigate</Link></div>;
  if (!authorized) return <div className="panel empty-state"><ShieldCheck size={34} /><h2>Investigation access required</h2><p>Your institution administrator must assign the Investigator role to use integrity cases.</p></div>;
  return <div className="record-list">
    <div className="form-note"><strong>Human judgment comes first.</strong> AI findings are investigative leads, not proof of a leak or who caused it. No automatic accusation, sanction or release decision is made. Text analysis only; no OCR or independent forensic verification.</div>
    {creating ? <form className="panel verification-form" onSubmit={e => {
      e.preventDefault(); if (!consent || mutation.isPending) return;
      const f = new FormData(e.currentTarget); const paper = String(f.get("paper") ?? "");
      mutation.mutate({ data: { institution: String(f.get("institution")), title: String(f.get("title")), concern: String(f.get("concern")), evidence: String(f.get("evidence")), ...(paper ? { paper } : {}) } });
    }}>
      <h2 className="text-xl font-semibold">New integrity case</h2>
      <fieldset disabled={mutation.isPending} className="grid min-w-0 gap-4">
        <label className="field">Institution<select name="institution" required value={currentInstitution} onChange={e => setInstitutionChoice(e.target.value)}>{allowedInstitutions.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}</select></label>
        <label className="field">Case title<input name="title" required minLength={3} maxLength={200} placeholder="e.g. Unverified pre-exam message" /></label>
        <label className="field">Integrity concern<textarea name="concern" required minLength={10} maxLength={6000} placeholder="Describe what concerns you, the timeline and what remains unverified." /></label>
        <label className="field">Evidence text<textarea name="evidence" required minLength={10} maxLength={20000} placeholder="Paste relevant text, identify its source and note whether dates or provenance are verified. Remove unnecessary personal information." /></label>
        <label className="field">Compare with paper (optional)<select name="paper" key={currentInstitution}><option value="">No paper comparison</option>{data.papers.filter(p => p.institution_id === currentInstitution).map(p => <option key={p.id} value={p.id}>{p.title} · v{p.version}</option>)}</select></label>
        <p className="form-note">Your concern, evidence and selected paper text will be sent to AI Gateway and saved in your institution. Only submit information you are authorized to share. This uses workspace AI credits.</p>
        <label className="role-option"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} />I am authorized to submit this evidence for AI analysis.</label>
      </fieldset>
      {mutation.isPending && <p className="form-note" role="status">Analyzing evidence and preparing explanations… Keep this page open. Generation may take a minute; please do not submit again.</p>}
      {mutation.error && <p className="form-error" role="alert">{mutation.error.message} Your form is preserved. Check existing cases before submitting again.</p>}
      <div className="form-actions"><button type="button" className="secondary-button" disabled={mutation.isPending} onClick={() => setCreating(false)}>Cancel</button><button className="primary-button" disabled={!consent || mutation.isPending}>{mutation.isPending ? "Analyzing…" : "Analyze evidence"}</button></div>
    </form> : selected ? <div className="record-list">
      <button className="secondary-button w-fit" onClick={() => { setSelected(""); reviewMutation.reset(); }}><ArrowLeft size={15} /> All cases</button>
      {detail.isPending && <p role="status">Loading case…</p>}
      {detail.error && <p className="form-error" role="alert">Case could not be loaded. <button onClick={() => detail.refetch()}>Try again</button></p>}
      {caseData && <>
        <article className="record-card"><div className="record-top"><h2 className="text-lg font-semibold">{caseData.title}</h2><span className="tag">{caseData.review_status.replaceAll("_", " ")}</span></div><p className="record-meta">{new Date(caseData.created_at).toLocaleString()} · {caseData.model} {caseData.paper_version ? `· Paper snapshot v${caseData.paper_version}` : "· No paper compared"}</p><h3 className="font-semibold mt-4">Submitted concern</h3><p className="record-body whitespace-pre-wrap">{caseData.concern}</p><details><summary className="cursor-pointer text-primary">View submitted evidence</summary><p className="record-body whitespace-pre-wrap">{caseData.evidence}</p></details></article>
        {caseData.paper_snapshot && <details className="record-card"><summary className="cursor-pointer text-primary">View paper text used in analysis · v{caseData.paper_version}</summary><p className="record-body whitespace-pre-wrap">{caseData.paper_snapshot}</p></details>}
        {caseData.status === "analyzing" && <div className="panel verification-form"><p role="status">Analysis has not recorded a final result. It may still be running; do not start another case. If interrupted, ask the owner to check AI request history.</p><button className="secondary-button" onClick={() => detail.refetch()}><RefreshCw size={15} /> Refresh case</button></div>}
        {caseData.status === "failed" && <p className="form-error record-card" role="alert">{caseData.error_message}</p>}
        {caseData.status === "completed" && !report && <p className="form-error" role="alert">The report could not be displayed safely. Do not rely on this case.</p>}
        {report && <>
          <article className="record-card"><div className="eyebrow">AI ASSESSMENT · NOT A VERDICT</div><h2 className="text-lg font-semibold mt-2">{assessmentLabels[report.assessment]}</h2><p className="record-body">{report.summary}</p></article>
          {report.findings.map((f,i) => <article key={i} className="record-card"><span className="tag">Lead {i+1} · human verification required</span><h3 className="text-lg font-semibold mt-3">{f.title}</h3><p className="record-body">{f.explanation}</p><h4 className="font-semibold text-sm">Supporting quotation · {f.source}</h4><blockquote className="form-note whitespace-pre-wrap mt-2">{f.quote}</blockquote><h4 className="font-semibold text-sm mt-4">Alternative explanation</h4><p className="record-body">{f.alternative}</p><h4 className="font-semibold text-sm">Human verification step</h4><p className="record-body">{f.next_step}</p></article>)}
          {!report.findings.length && <p className="form-note">No grounded findings were identified. This does not establish that no integrity issue occurred.</p>}
          <article className="record-card"><h3 className="font-semibold">Limitations</h3><ul className="list-disc pl-5 text-sm space-y-2 mt-3">{report.limitations.map((s,i) => <li key={i}>{s}</li>)}</ul><h3 className="font-semibold mt-5">Recommended human next steps</h3><ul className="list-disc pl-5 text-sm space-y-2 mt-3">{report.next_steps.map((s,i) => <li key={i}>{s}</li>)}</ul></article>
          <form key={`${caseData.id}-${caseData.reviewed_at}`} className="panel verification-form" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); const status = f.get("status"); if (status === "follow_up" || status === "dismissed") reviewMutation.mutate({ data: { id: caseData.id, status, notes: String(f.get("notes")) } }); }}>
            <h2 className="text-lg font-semibold">Human review</h2><label className="field">Review decision<select name="status" defaultValue={caseData.review_status === "dismissed" ? "dismissed" : "follow_up"}><option value="follow_up">Follow-up needed</option><option value="dismissed">Dismiss concern based on human review</option></select></label><label className="field">Review explanation<textarea name="notes" required minLength={10} maxLength={6000} defaultValue={caseData.review_notes} placeholder="Explain your assessment, independently checked facts, and next actions." /></label>
            {caseData.reviewed_at && <p className="form-note">Human review recorded {new Date(caseData.reviewed_at).toLocaleString()}. This does not determine guilt or innocence.</p>}
            {reviewMutation.error && <p className="form-error" role="alert">{reviewMutation.error.message}</p>}
            <button className="primary-button" disabled={reviewMutation.isPending}>{reviewMutation.isPending ? "Saving review…" : "Save human review"}</button>
          </form>
        </>}
      </>}
    </div> : <>
      <div className="section-toolbar"><button className="primary-button" onClick={() => { mutation.reset(); setCreating(true); }}><ScanSearch size={16} /> New investigation</button><button className="secondary-button" onClick={() => list.refetch()}><RefreshCw size={15} /> Refresh cases</button></div>
      {list.isPending && <p role="status">Loading investigation cases…</p>}
      {list.error && <p className="form-error" role="alert">Unable to load cases. Use Refresh cases to try again.</p>}
      {list.data?.map(c => <article key={c.id} className="record-card"><div className="record-top"><h2 className="font-semibold">{c.title}</h2><span className="tag">{c.status}</span></div><p className="record-meta">{new Date(c.created_at).toLocaleString()} · Human review: {c.review_status.replaceAll("_", " ")}</p><button className="secondary-button" onClick={() => setSelected(c.id)}>Open case</button></article>)}
      {list.data?.length === 0 && <div className="panel empty-state"><ScanSearch size={34} /><h3>No integrity cases yet</h3><p>Start with a concern and evidence you are authorized to share. Explained findings are saved for human review.</p></div>}
      <p className="quiet-message">Latest 50 cases · Only your authorized institutions</p>
    </>}
  </div>;
}
