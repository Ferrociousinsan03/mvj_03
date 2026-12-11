import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Building2,
  Fingerprint,
  ScanSearch,
  ScrollText,
  LockKeyhole,
} from "lucide-react";
import { meta } from "@/lib/examguard";
import { GhostMark, BrandWordmark } from "@/components/examguard/logo";
import { ThemeToggle } from "@/components/examguard/theme-toggle";

const HERO = "/__l5e/assets-v1/02d0fdc8-6187-4e99-8dce-d9a3c500bfa5/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => meta("Secure examination papers"),
  component: Welcome,
});

const steps = [
  { icon: BookOpen, title: "Question bank", text: "Institution-owned questions, organised by topic and difficulty." },
  { icon: ClipboardCheck, title: "Five trustees, three approvals", text: "Every paper version needs independent sign-off before it can be scheduled." },
  { icon: Building2, title: "Timed centre release", text: "Exam centres open a paper only at its scheduled time, and every opening is logged." },
  { icon: Fingerprint, title: "Leak verification", text: "Upload a suspicious file and see instantly whether it matches an official paper." },
  { icon: ScanSearch, title: "AI-assisted investigations", text: "AI surfaces leads with quoted evidence. People make the decisions." },
  { icon: ScrollText, title: "Full audit trail", text: "Every action is recorded so nothing happens off the record." },
];

function Welcome() {
  return (
    <div className="welcome">
      <header className="welcome-nav">
        <Link to="/" className="brand" aria-label="Ghost Paper home">
          <GhostMark size={36} />
          <BrandWordmark tagline={false} />
        </Link>
        <div className="welcome-nav-actions">
          <ThemeToggle />
          <Link to="/preview/$section" params={{ section: "dashboard" }} className="ghost-link">
            Live demo
          </Link>
          <Link to="/auth" className="primary-button">
            Sign in
          </Link>
        </div>
      </header>

      <section className="welcome-hero">
        <div className="welcome-copy">
          <span className="mono-kicker">
            <span className="pulse-dot" /> EXAM INTEGRITY PLATFORM
          </span>
          <h1>
            Exam papers that stay <em>invisible</em> until the moment they matter.
          </h1>
          <p>
            Ghost Paper protects every examination from question bank to exam hall: independent trustee
            approvals, timed centre release, leak verification and AI-assisted investigations.
          </p>
          <div className="welcome-ctas">
            <Link to="/auth" className="primary-button big">
              Open your workspace <ArrowRight size={16} />
            </Link>
            <Link to="/preview/$section" params={{ section: "dashboard" }} className="secondary-button big">
              Explore the sample workspace
            </Link>
          </div>
          <dl className="welcome-stats">
            <div>
              <dt>Trustees per paper</dt>
              <dd>5</dd>
            </div>
            <div>
              <dt>Approvals to release</dt>
              <dd>3</dd>
            </div>
            <div>
              <dt>Fingerprint</dt>
              <dd>SHA-256</dd>
            </div>
          </dl>
        </div>
        <div className="welcome-art">
          <img src={HERO} alt="Stack of protected exam papers with a padlock and approval seal" fetchPriority="high" width={1472} height={1104} />
          <div className="float-chip chip-a">
            <LockKeyhole size={14} /> Locked until 09:00
          </div>
          <div className="float-chip chip-b">
            <ClipboardCheck size={14} /> 3 / 5 trustees approved
          </div>
        </div>
      </section>

      <section className="welcome-steps">
        <span className="mono-kicker">HOW IT WORKS</span>
        <h2>One chain of trust, from question to exam hall.</h2>
        <div className="step-grid">
          {steps.map((s, i) => (
            <article key={s.title} className="step-card" style={{ animationDelay: `${i * 70}ms` }}>
              <span className="step-index">{String(i + 1).padStart(2, "0")}</span>
              <s.icon size={22} />
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="welcome-footer">
        <span>
          <GhostMark size={18} /> Ghost Paper
        </span>
        <span className="mono">Secure · Distribute · Verify · Investigate</span>
      </footer>
    </div>
  );
}
