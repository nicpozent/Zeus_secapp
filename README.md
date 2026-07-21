# Handoff: Zeus Security Assessment Platform

## Overview
Zeus is an AI‑assisted, human‑governed platform for **authorised** security assessment —
OSINT, OWASP web/API testing, penetration testing and ethical hacking. It is the
governance/control plane that orchestrates AI proposals, deterministic policy, human
approvals and **isolated Kali Linux execution**, all under a complete audit trail. The
signature UX is the pipeline: **AI proposes → policy + humans decide → Kali executes → audited.**

## About the design files
The files in this bundle are **design references created in HTML** — a prototype showing the
intended look, structure and behaviour. They are **not production code to copy**. The task is
to **recreate these designs in the target codebase's environment** (see recommended stack in
`CLAUDE.md`), using its established patterns, component library and design system — or, if no
codebase exists yet, to choose an appropriate stack (React + TypeScript recommended) and
implement there.

## Fidelity
**High‑fidelity.** Colours, typography, spacing, layout and interactions are final. Recreate
the UI faithfully using the codebase's libraries, and reproduce the token set in
`DESIGN_TOKENS.md`. Behaviour and governance rules in `SDD.md` are the specification.

## Read these in order
1. **CLAUDE.md** — orientation, non‑negotiable invariants, tech direction, personas, build order.
2. **SDD.md** — full spec: architecture, ActionIntent pipeline, data model, every screen,
   interaction rules, NFRs, and what's out of prototype scope.
3. **DESIGN_TOKENS.md** — exact colours, fonts, themes, layout, component states.
4. **Zeus Security Assessment.dc.html** — the interactive reference prototype (open in a browser).

## What's in the prototype (screens)
Five role‑gated nav groups:
- **ASSESS:** Engagement Overview (cockpit, two hero layouts), OSINT (+ dark‑web
  investigation & scheduled monitoring), Threat Model (STRIDE + DFD + derive‑test), Test
  Plan (OWASP coverage), Assessment Console (target → ActionIntent pipeline), Runbooks.
- **GOVERN:** Approvals & Policy (four‑eyes, delegation, policy‑as‑code), Findings &
  Evidence (drill‑down, validate, remediation lifecycle), Reporting (preview/version/export),
  Analytics.
- **INTELLIGENCE:** AI & Audit (Cohere posture, AI boundary, hash‑chained audit stream).
- **PLATFORM:** Tool Adapters (Kali tool registry), OSINT Connectors, Kali Runners (live +
  kill‑switch), Integrations & Keys (Kali/Cohere/connector config).
- **ADMINISTER** (admin only): Access & Roles (Entra ID, capability grants, matrix).

Global: engagement switcher, tenant switcher, ⌘K command palette, Cohere copilot drawer,
notifications, three themes, kill‑switch. Full detail per screen is in `SDD.md §4`.

## Personas
Pentester, Ethical Hacker, Platform Administrator, Stakeholder — each with a different nav,
capability set and tailored reporting. Provisioned from Azure Entra ID. Capability matrix in
`CLAUDE.md` / `SDD.md`. RBAC must be enforced server‑side, not just in the UI.

## The invariants that define the product (do not remove)
Default‑deny/fail‑closed · AI proposes but never executes/authorises · everything is a bounded
ActionIntent · deterministic policy before humans · four‑eyes for exploit‑class · segregation
of duties · scope is law (host/wildcard/CIDR) · ephemeral isolated Kali runners + kill‑switch ·
immutable hash‑chained audit + WORM evidence · passive OSINT never touches Kali. Details and
rationale in `CLAUDE.md`.

## State & behaviour
Per‑engagement state (switching engagement filters all content). Inline‑editable fields persist
on blur. Every mutation appends an audit event. See `SDD.md §5` for scope resolution, the
authorisation gate, capability gating, four‑eyes/delegation, kill‑switch, dark‑web routing,
command palette and copilot behaviour.

## Files in this bundle
- `CLAUDE.md`
- `SDD.md`
- `DESIGN_TOKENS.md`
- `Zeus Security Assessment.dc.html` — design reference prototype
- `support.js` — runtime for the prototype only (**not** for production; ignore when building)

## Note on the prototype runtime
`Zeus Security Assessment.dc.html` is authored as a single component with a small runtime
(`support.js`). Treat it strictly as a visual/behavioural reference — inspect it in a browser
and read the source for exact copy, layout and logic, but implement production cleanly per the
SDD in your own architecture.
