# Zeus — Security Assessment Platform (production app)

Production React + TypeScript implementation of the Zeus governance plane, built
from the design reference in the repository root (`../SDD.md`, `../DESIGN_TOKENS.md`,
`../CLAUDE.md`) and the HTML prototype. This is the app to ship — the root
`Zeus Security Assessment.dc.html` is a visual/behavioural reference only.

## What Zeus is

An AI-assisted, **human-governed** platform for authorised security assessment
(OSINT, OWASP web/API testing, pentesting, ethical hacking). Zeus is the
control/governance plane; Kali is the execution plane; Cohere is a reasoning
assistant. The signature principle, enforced throughout:

> **AI proposes → deterministic policy + humans decide → Kali executes in isolation → everything is audited.**

## Stack

- **React 18 + TypeScript + Vite**
- **Zustand** typed store (`src/store/useStore.ts`) — all state + governance actions
- Theming via CSS custom properties; three themes (Command / Daylight / Carbon)
  swapped as a single variable block on the app root (`src/theme/themes.ts`)
- Fonts: Space Grotesk (display), IBM Plex Sans (body), IBM Plex Mono (labels/code)

## Run

```bash
npm install
npm run dev        # dev server
npm run build      # typecheck (tsc -b) + production build
npm run preview    # preview the production build
```

## Structure

```
src/
  App.tsx                 theme application, keyboard (⌘K / Esc), clock, view router
  types.ts                domain model (Engagement, Job, Finding, Threat, …)
  theme/themes.ts         the 3 theme variable maps + labels
  data/
    constants.ts          STAGE_ORDER/META, personas, CAPS, capability matrix, nav
    seed.ts               faithful seed data (ENG-2026-014 "Checkout & Payments")
  lib/
    scope.ts              scope resolution: exact host / *.wildcard / CIDR containment
    infer.ts              tool/class/risk/four-eyes inference for new intents
    util.ts               audit hash, ids, clock, initials
  store/useStore.ts       Zustand store: pipeline, four-eyes, kill-switch, grants, audit…
  components/
    Sidebar.tsx           5 role-gated nav groups + profile switcher
    Header.tsx            engagement/tenant switch, ⌘K, copilot, status, notifs, themes, kill-switch
    ui.tsx                shared primitives (Card, Btn, Chip, Pill, Avatar, ViewHead…)
    Overlays.tsx          command palette, copilot drawer, modals, toast
  views/                  the 16 screens across ASSESS / GOVERN / INTELLIGENCE / PLATFORM / ADMINISTER
```

## Governance invariants implemented

- **Fail-closed / default-deny** — unauthorised engagement, out-of-scope target,
  ungranted capability, or exploit-class without four-eyes → the intent is **denied**
  with a specific, human-readable policy reason (see `createTarget` in the store).
- **Scope is law** — real matching (exact host, `*.wildcard` suffix, CIDR containment),
  never a substring check (`src/lib/scope.ts`).
- **Everything is an ActionIntent** — the Assessment Console walks each job through the
  six-stage pipeline `proposed → policy → approval → manifest → running → evidence`.
- **Four-eyes + segregation of duties** — exploit-class intents hold at `approval`;
  only a Platform Admin can approve, and a proposer can never approve their own intent.
- **Kill-switch** — tears down all running/sealing runners and halts running jobs.
- **Immutable audit** — every mutation appends a hash-chained audit event.
- **Passive OSINT never touches Kali** — dark-web monitors route to connector APIs + Cohere.
- **RBAC** — per-persona capability set drives nav visibility and available actions.

## Live mode — server-enforced governance

By default the app runs fully client-side (offline demo). Point it at the governance API
(`../server`) to have the **server** make the policy decisions instead of the browser:

```bash
# terminal 1
cd ../server && npm install && npm run dev      # http://127.0.0.1:8787

# terminal 2
VITE_ZEUS_API=http://127.0.0.1:8787 npm run dev
```

With `VITE_ZEUS_API` set, proposing a target in the Assessment Console POSTs to the server,
and the pipeline stage + denial reason come back from the deterministic policy engine — the
browser computes nothing. See `src/api/client.ts` for the full typed client (propose /
advance / approve / deny / authorise / kill-all / audit / manifest verify).

## Still requires real infrastructure

Real Entra OIDC tenant, a live Cohere key, actual ephemeral Kali execution, a WORM evidence
store, real OSINT connectors, and paginated PDF/DOCX rendering. The server exposes clean
adapter seams for each (see `../server/README.md`).
