# CLAUDE.md — Zeus Security Assessment Platform

> This file orients Claude Code for building the **production** Zeus platform from the
> HTML prototype in this bundle. Read `SDD.md` for the full specification and
> `DESIGN_TOKENS.md` for exact visual values. The file
> `Zeus Security Assessment.dc.html` is a **design reference prototype**, not code to ship.

---

## What Zeus is

Zeus is an **AI‑assisted, human‑governed security assessment platform** for authorised
OSINT, OWASP web/API testing, penetration testing and ethical hacking. It is the
**control/governance plane**; **Kali Linux** is the **execution plane**; **Cohere** is a
**reasoning/correlation assistant**. The signature principle, enforced everywhere:

> **AI proposes → deterministic policy + humans decide → Kali executes in isolation → everything is audited.**

The LLM never gets a shell and never authorises or executes. Every action is a
schema‑constrained **ActionIntent** that must clear **policy‑as‑code**, **four‑eyes human
approval** and a **signed JobManifest** before an **ephemeral Kali runner** runs it.

## The non‑negotiable invariants (do not "optimise" these away)

1. **No direct execution by AI.** AI output is untrusted *data*, never an instruction. It
   may interpret, plan, draft, correlate, summarise — never authorise, never execute.
2. **Fail‑closed.** If policy, scope, authorisation, capability grant or approval is
   missing → the action is **denied**, not "best‑effort". Default deny.
3. **Everything is an ActionIntent.** Console targets, scans, exploit validation, privesc
   — all become bounded JSON intents through the same pipeline. No side channels.
4. **Deterministic policy runs before humans.** Policy‑as‑code (scope, capability, impact,
   window) evaluates first; humans only ever approve what policy already allowed.
5. **Four‑eyes for anything exploit‑class.** Exploit validation and privilege escalation
   require a granted capability **and** a second‑person approval **and** an active window.
6. **Segregation of duties.** The identity that proposes an intent may not approve it.
7. **Immutable audit.** Every mutation appends a hash‑chained audit event. Evidence is
   hashed on capture and stored WORM (write‑once).
8. **Scope is law.** Every target is resolved against the engagement's allow‑list
   (exact host, `*.wildcard`, and CIDR) before anything runs. Out‑of‑scope → denied.
9. **Kali runners are ephemeral & isolated.** Per‑job container/VM, JIT credentials,
   egress restricted to in‑scope targets, destroyed after the job. A global **kill‑switch**
   tears down all runners and halts running jobs.
10. **Passive OSINT never touches Kali.** Dark‑web/breach monitoring uses read‑only
    connector APIs + Cohere correlation only.

## Tech direction (recommended, adapt to house standards)

- **Frontend:** React + TypeScript, Vite. The prototype is a single React‑style class
  component; production should decompose into per‑view route components + a typed store
  (Zustand or Redux Toolkit). Styling: the prototype uses inline styles + CSS variables —
  reproduce the token set in `DESIGN_TOKENS.md` as CSS custom properties and a theme
  provider (three themes: Command/Daylight/Carbon). Fonts: **Space Grotesk** (display),
  **IBM Plex Sans** (body), **IBM Plex Mono** (code/labels).
- **Backend:** an API gateway (REST/GraphQL) + a **policy engine** service (OPA/Rego or an
  equivalent deterministic rule evaluator) + an **orchestration/broker** service that signs
  JobManifests and dispatches to a **runner pool**.
- **Execution:** Kali runners as ephemeral containers (Azure Container Instances / AKS jobs,
  or a warm pool of `kali-rolling`/`kali-headless`). Each Kali tool is wrapped by a
  **versioned, allow‑listed adapter** (fixed command template ← bounded JSON params →
  normalised observations). See SDD §Adapters.
- **Identity:** Azure Entra ID (OIDC). App roles from an Enterprise Application drive the
  four personas. RBAC enforced server‑side, not just in the UI.
- **AI:** Cohere via an internal gateway that minimises/redacts content, returns
  proposals only, and logs every call to the audit trail.
- **Storage:** relational DB for engagements/findings/audit; WORM object store for evidence;
  a secrets/config vault for connector + Kali + Cohere keys.

## Personas & capabilities (enforce server‑side)

| Capability | Pentester | Ethical Hacker | Platform Admin | Stakeholder |
|---|---|---|---|---|
| View dashboards & reports | ✓ | ✓ | ✓ | ✓ |
| Propose ActionIntents | ✓ | ✓ | — | — |
| Run low‑impact jobs | ✓ | ✓ | — | — |
| Internal‑network testing | request | ✓ | — | — |
| Exploit validation | request | ✓ | — | — |
| Privilege escalation | request | request | — | — |
| Approve (four‑eyes) | — | — | ✓ | — |
| Grant capabilities / map roles | — | — | ✓ | — |

`request` = must request the capability; a Platform Admin grants it. Reports are tailored
per persona (Stakeholder → management report; others → technical report).

## Build order (suggested milestones)

1. **Foundations:** auth (Entra OIDC), persona/RBAC, engagement CRUD, theming, shell nav.
2. **Governance core:** ActionIntent model, policy engine, scope resolver (host/wildcard/CIDR),
   four‑eyes approvals, hash‑chained audit.
3. **Execution:** adapter registry, JobManifest signing, broker, ephemeral Kali runners with
   streaming logs + kill‑switch, WORM evidence.
4. **Assessment content:** OSINT + connectors + dark‑web monitoring, threat model (STRIDE +
   DFD + derive‑test), test plan + OWASP coverage, findings + remediation lifecycle.
5. **Reporting & analytics:** templated reports (PDF/versioned + evidence appendix), metrics.
6. **AI:** Cohere gateway + copilot (read‑only, cited, proposals‑only), STRIDE generation,
   dark‑web correlation.
7. **Polish:** command palette (⌘K) that runs actions, notifications, integrations & keys.

## What to preserve from the prototype

- The **five nav groups** (ASSESS, GOVERN, INTELLIGENCE, PLATFORM, ADMINISTER) and their
  role‑based visibility.
- The **six‑stage pipeline** (ActionIntent → Policy → Approval → Manifest → Running →
  Evidence) — it is the product's spine, visible in the Console.
- The **fail‑closed denials with human‑readable reasons** (they teach the governance model).
- Inline editability of engagement/scope/RoE/threat fields (persist on blur).

## Gotchas learned building the prototype

- Boolean HTML attributes driven by data must be camelCased in React
  (`contentEditable`, not `contenteditable`) or they won't emit.
- Scope matching must be real: exact host, `*.wildcard` suffix, and CIDR containment —
  never a naive substring check.
- Dark‑web monitoring routes to **connector APIs + Cohere**, never to a Kali runner.
