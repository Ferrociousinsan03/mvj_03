# EXAMGUARD — First release

- [x] Administration overview and explicitly labeled sample workspace.
- [x] Real accounts with email, Google and Lovable sign-in; Administrator / Exam Applicant onboarding.
- [x] Isolated institution workspaces, protected staff roles, persisted question editing and paper generation.
- [x] Five-trustee assignments, version-specific decisions and approval-gated schedules.
- [x] Audit history and device-local SHA-256 integrity comparison.
- [x] Desktop/mobile checks, live test-account workflow and examination-rule tests.

## Current request

- [x] Fix subject capitalization in paper generation and use saved-subject choices; verified signed-in mobile 12 × 10 generation, uppercase compatibility and 13-topic rejection. Temporary paper removed; 27 tests passed.

- [x] Add 12 dummy Mathematics topics with 10 distinct questions each to the sample question bank.
- [x] Support adding the same 120 questions to the signed-in institution for real paper generation, without duplicates.
- [x] Verify 120 distinct samples, topic searches, live import/re-import preserving existing questions, and 12×10 paper generation; 21 tests passed.
- [x] Populate the owner's live maths bank directly on request: preserve the original 3 questions and add 117, giving 12 topics with 10 questions each and explicit maintenance audit entries.

- [x] Verify mobile account setup/sign-out, question CRUD/search, generation, independent trustee approvals, schedules and revision invalidation; fix the navigation overlay and mobile controls.
- [x] Add institution-isolated text-based AI investigation cases, immutable paper snapshots, explained findings and saved human review.
- [x] Verify real AI success, simulated failure display, stream/credit recovery tests, permissions and cross-institution isolation; 17 tests passed.
- [ ] Full password sign-in remains unverified: the temporary test account's password setup returned a service error. Email confirmation delivery and Google/Lovable sign-in completion are also unverified.

## Not included in this first release

Encrypted centre distribution, downloadable paper PDFs, digitally signed offline authorization, evidence OCR, applicant examination services and automated alerts are not operational. Do not use this release to distribute confidential real examination packages. AI investigations analyze submitted text and one authorized paper; findings are leads, not proof.

- [x] Full UI/UX redesign (waiting on remaining design answers)
- [x] Welcome page at / explaining EXAMGUARD, linking to sign in and preview
- [x] Role-based menu: show only items relevant to each role
- [x] Step-by-step paper creation flow (questions → generate → trustees → schedule)
- [x] Rename app to Ghost Paper and design a new logo + favicon

## AI proctoring — phased delivery

- [ ] Phase 1: proctoring data model, institution access rules, configuration, direct applicant assignment and tests.
- [ ] Phase 2: applicant examination interface and identity verification (requires separate approval).
- [ ] Phases 3–8: camera analysis, browser alerts, secure evidence, monitoring review, reports and optimization (each requires separate approval).
