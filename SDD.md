# Software Design Document — Zeus Security Assessment Platform

**Status:** design reference for implementation · **Source:** HTML prototype `Zeus Security Assessment.dc.html`
**Fidelity:** High‑fidelity (final colours, type, spacing, interactions). Recreate in the
target codebase's stack; do not ship the HTML. Read alongside `CLAUDE.md` and `DESIGN_TOKENS.md`.

---

## 1. Purpose & scope

Zeus is a governance cockpit for **authorised** security work — OSINT, OWASP web/API
testing, penetration testing, ethical hacking. It orchestrates AI proposals, deterministic
policy, human approvals and isolated Kali execution under a complete audit trail. The
anchor scenario used throughout the prototype: **ENG‑2026‑014 "Checkout & Payments"**, an
authorised assessment of Biltema e‑commerce (staging in scope, production excluded).

### 1.1 Actors (personas)
- **Pentester** (Omar Haddad) — authorised app/API testing; internal & exploit are request‑only.
- **Ethical Hacker** (Erik Nilsson) — offensive validation + privilege escalation.
- **Platform Administrator** (Anna Svensson) — access, adapters, approvals, governance; no test execution.
- **Stakeholder** (Johan Falk) — read‑only dashboards + management report.

Users/groups are provisioned from **Azure Entra ID** (Enterprise Application / App
registration); app‑role assignment → persona → capability set.

---

## 2. Architecture (three planes)

```
 CONTROL / GOVERNANCE PLANE (Zeus)        REASONING (Cohere)        EXECUTION (Kali)
 ┌───────────────────────────────┐        ┌───────────────┐        ┌────────────────────┐
 │ UI · API gateway              │  intent │ Cohere gateway│ propose│ Adapter registry   │
 │ Policy engine (deterministic) │◀───────▶│ (minimised,   │───────▶│ Ephemeral runners  │
 │ Approvals (four‑eyes)         │         │  read‑only,   │        │ (kali‑rolling)     │
 │ Orchestration / broker        │ signed  │  cited)       │        │ Streaming logs     │
 │ Audit (hash‑chained) · WORM   │ manifest└───────────────┘        │ WORM evidence out  │
 └───────────────────────────────┘                                 └────────────────────┘
        ▲ Entra ID OIDC (personas / RBAC)      OSINT connectors (APIs) ──▶ correlation only
```

### 2.1 The ActionIntent pipeline (six stages — product spine)
`STAGE_ORDER = [proposed, policy, approval, manifest, running, evidence]`

| Stage | Label | Owner | Meaning |
|---|---|---|---|
| proposed | ActionIntent | AI | Cohere gateway proposes a bounded JSON intent |
| policy | Policy check | Deterministic | Policy‑as‑code evaluates scope/capability/impact/window |
| approval | Approval | Human | Four‑eyes sign‑off (required for exploit‑class) |
| manifest | JobManifest | System | Signed, immutable execution manifest |
| running | Running | Kali runner | Ephemeral runner executes the adapter |
| evidence | Evidence | System | Output normalised, hashed, WORM‑stored |

A denied intent short‑circuits with a human‑readable reason and is audited. Exploit‑class
intents (`fourEyes = true`) cannot auto‑advance past `approval`.

Stage colours: proposed `#2E93E6`, policy `#ffb020`, approval `#ff3d6e`, manifest `#a78bfa`,
running `#37d39b`, evidence `#2E93E6`. (Glyphs in prototype: ✦ ⚖ ⚖/scale ▤ ▶ ❖.)

---

## 3. Data model (core entities)

```ts
Engagement {
  id: "ENG-YYYY-NNN"; title; client; status: "SCOPING"|"ACTIVE"|archived;
  authorised: boolean; authRef;                     // written authorisation
  inScope: string[]; exclusions: string[];          // allow-list + exclusions
  profiles: string[];                                // Web, API, Cloud/Azure, Network, Container, Repo, Mobile
  environment; maxImpact; dataClass; retention; emergency; aiProvider: boolean;
  roe: { AUTHORITY, WINDOW, ENVIRONMENT, PROFILE, "MAX IMPACT", EXCLUSIONS, "DATA CLASS", RETENTION };
  fresh: boolean;                                    // drives empty-state
}
Job (ActionIntent) {
  id: "AI-NNNN"; tool; klass; obj; target;
  risk: "low"|"medium"|"high"; stage; fourEyes; internal; denyReason;
  params: JSON; proposer; by; delegatedTo; attack;   // ATT&CK tactic·technique
  engId;
}
Threat { id:"T-NN"; engId; title; stride; asset; likelihood; impact; risk; mitig; residual; test; ai }
Test   { id:"TC-NN"; engId; title; from(threatId); profile; state; result; owner }
Finding{ id:"FND-NN"; engId; title; sev:"Critical"|"High"|"Medium"|"Low"; owasp; target; conf;
         state:"…"|"Validated"; evidence:int; remed:"Open"|"Ticketed"|"Fixed"|"Retest"|"Closed"; ticket }
Evidence[findingId] = [{ kind, src, hash:"sha256:…", t, body }]   // WORM, hashed
DarkwebMonitor { id; name; scope; cadence; status; last; hits; sev }
Adapter { id; tool; ver; pkg("kali: …"); klass; schema; attack; status:"Enabled"|"Disabled"; allow }
Connector { id; name; kind; status:"Connected"|"Not connected"; rate; last }
Runner { id; image; job; state:"Running"|"Sealing evidence"|"Idle"|"Terminated"; zone; ttl; cpu; log[] }
CapabilityRequest { id; role; by; cap; reason; status:"Pending"|"Granted"|"Denied" }
AuditEvent { t; actor; action; detail; hash }        // append-only, hash-chained
Settings { kaliMode; kaliImage; kaliEndpoint; kaliAuth; kaliPool; egress;
           cohereEndpoint; cohereModel; cohereKey; keys:{connectorId: apiKey} }
```

State is per‑engagement: switching `activeEngId` filters jobs/threats/tests/findings/OSINT.
A freshly created engagement is empty (shows the "Get started" card) until work happens.

---

## 4. Screens (views)

Global chrome, then the five nav groups. Layout: fixed **252px** left sidebar
(sticky, full height) + fluid main. Header is sticky, blurred, **wraps** on narrow widths.

### 4.0 Global chrome
- **Sidebar:** brand lockup (Zeus trident/lightning mark + "SECURITY ASSESSMENT"), nav
  groups, and a bottom **profile switcher** (persona avatar + name; opens "SWITCH PROFILE").
- **Header (left→right):** engagement switcher (id · title, click to switch / register /
  new); **Tenant** dropdown; **⌕ search / ⌘K**; **✦ Copilot**; **status pill**
  (ACTIVE/SCOPING w/ pulsing dot); **🔔 notifications** (unread badge); live **clock**;
  **theme** segmented control (Command/Daylight/Carbon); brand logos; **◼ Kill‑switch**
  (destructive). `Esc` closes any overlay; `⌘/Ctrl‑K` toggles the palette.

### 4.1 ASSESS
- **Engagement Overview** — cockpit. Two switchable hero layouts: **A Command grid** and
  **B Briefing**. Contains: authorisation banner + **Authorise** action when SCOPING
  (fail‑closed until signed); **Entra SSO session** card; RoE chips; six‑stage pipeline
  stats; phase tracker; findings roll‑up; approvals mini‑queue; editable **scope allow‑list
  + exclusions**; "Get started" card on fresh engagements.
- **OSINT** — collection‑feeds strip (how the surface is fed); **Dark‑Web Investigation**
  (query domain → Cohere‑correlated exposure of emails / passwords / assets / mentions,
  each with provenance + severity); scheduled **breach monitors** with "+ Schedule check"
  → config modal (what / scope‑selectors / cadence / severity); discovered‑entities table
  with provenance, confidence and in‑scope/excluded decision.
- **Threat Model** — Cohere STRIDE generator (architecture text → candidate threats,
  AI‑tagged, human review required); editable **DFD** (rename nodes, add node, trust
  boundaries); threats table (STRIDE, risk, residual, mitigation) with per‑threat
  **Derive test** (links threat → test).
- **Test Plan** — **OWASP Top‑10 / API Top‑10 coverage matrix** (Not covered / Tested /
  Finding) + test cases traceable to threats.
- **Assessment Console** — the signature flow. **+ New target / intent** modal: perspective
  (External / **Internal network**), asset type (Database / IIS·Website / Server·Host /
  Application server / Network range), objective (Discovery / Vuln scan / Config review /
  **Exploit validation** / **Privilege escalation**), credential context. Infers tool +
  class + risk + four‑eyes. Jobs render as pipeline rows with ATT&CK tags; advance through
  stages; out‑of‑scope / unauthorised / ungranted → **denied** with reason. Capability
  request buttons live here. Job manifest modal shows bounded params.
- **Runbooks** — methodology playbooks per persona; tickable steps w/ progress; attach to
  engagement (audited).

### 4.2 GOVERN
- **Approvals & Policy** — four‑eyes queue (proposer vs approver shown, **expiry
  countdown**, **Delegate**), gated so a proposer can't approve (segregation of duties);
  deterministic **policy‑as‑code** rule list.
- **Findings & Evidence** — filter chips (All/severities/Open/Closed); each finding →
  **evidence drill‑down modal** (HTTP request/response, tool output, screenshots, sha256
  hashes, WORM note); **Validate**; **remediation lifecycle** Open→Ticketed(auto Jira
  ref)→Fixed→Retest→Closed.
- **Reporting** — role‑tailored cards ("FOR YOU" badge) → **report preview modal**:
  summary, findings, threat→test→finding→risk traceability, **evidence appendix** (hashed),
  **version history**, **Save version**, **Export PDF** / Download.
- **Analytics** — coverage %, mean‑time‑to‑fix, validated / remediated / total, policy
  denials; findings‑over‑time bars; severity distribution; jobs‑by‑pipeline‑stage.

### 4.3 INTELLIGENCE
- **AI & Audit** — Cohere gateway posture; the **AI boundary** statement (may interpret/
  plan/draft; never authorise/execute); the immutable, hash‑chained **audit stream**
  (colour‑coded actions).

### 4.4 PLATFORM
- **Tool Adapters** — registry table: tool + version, **Kali package**, class, **bounded
  param schema**, ATT&CK, Enabled/Disabled toggle. "Adapters, not a shell."
- **OSINT Connectors** — source feeds (HIBP, dark‑web crawler, Shodan, Censys,
  GrayHatWarfare, crt.sh, VirusTotal) with connect toggle, rate, last pull,
  "COHERE‑CORRELATED" tag.
- **Kali Runners** — live ephemeral runners: image, egress zone, TTL, CPU, **streaming
  log**, per‑runner **tear down**; page‑level + header **kill‑switch (stop all)**.
- **Integrations & Keys** — click‑to‑edit config: **Kali execution backend** (runner
  backend/mode, endpoint, image, auth, warm‑pool, **egress policy**), **Cohere gateway**
  (endpoint, model, API key), **OSINT connector API keys** (per connector, configured/not
  set). **Save** vaults + audits.

### 4.5 ADMINISTER (Platform Administrator only)
- **Access & Roles** — Entra ID sync; principals (users + groups) → app‑role mapping
  (cycle role); **capability requests** → Grant/Deny; **capability matrix**.

---

## 5. Key interactions & rules

- **Scope resolution:** a target resolves in‑scope iff it matches the engagement allow‑list
  by exact host, `*.wildcard` suffix, **or CIDR containment**. Discovery may be allowed
  pre‑resolution; everything else is denied off‑scope.
- **Authorisation gate:** while `!engagement.authorised`, all active testing is denied
  (fail‑closed). "Authorise engagement" flips SCOPING→ACTIVE and unlocks the pipeline.
- **Capability gating:** internal‑network testing, exploit validation and privilege
  escalation each require a granted capability for the acting persona; otherwise the intent
  is denied with the specific policy code (POL‑01 scope, POL‑03 exploit‑class, etc.) and the
  user is pointed to "Request …".
- **Four‑eyes + delegation:** exploit‑class intents hold at `approval`; an Admin approves or
  delegates; proposer ≠ approver.
- **Kill‑switch:** tears down all Running/Sealing runners and flips running jobs to denied
  ("Halted by global kill‑switch"), audited.
- **Dark‑web monitor routing:** config → scheduler → **connector APIs** (read‑only) →
  normalise → **Cohere correlate/summarise** → observations + notifications. **Never Kali.**
- **Command palette (⌘K):** searches findings/threats/tests/engagements/audit **and** runs
  actions (New engagement, New target, Authorise, Open Kali runners, Ask Copilot, Kill‑switch).
- **Copilot:** read‑only, cites evidence, proposals only; answers computed from live
  engagement state (summary, exec summary, "what to test next", governance explainer). In
  production wire to Cohere via the gateway.
- **Persistence:** inline‑editable fields (engagement title/target, scope rows, threat
  title/mitigation, DFD node names, settings) persist on blur. Every mutation appends an
  audit event; user‑facing toast on notable mutations.

---

## 6. Visual system (summary; full values in DESIGN_TOKENS.md)

- **Type:** Space Grotesk (display/headlines, 700), IBM Plex Sans (body), IBM Plex Mono
  (labels, ids, code, metrics). Minimum body ~11–13px; mono labels 9–11px uppercase w/ tracking.
- **Three themes** via CSS custom properties on the root container: **Command** (deep navy,
  default), **Daylight** (light), **Carbon** (near‑black). Only the variable set changes.
- **Brand:** primary blue `#2E93E6`, deep blue `#3358d4`, gradient `135deg #3358d4→#2E93E6`;
  hot/destructive gradient `#ff3d6e→#ff7a45`; success `#37d39b`, warn `#ffb020`, accent/
  critical `#ff3d6e`, violet `#a78bfa`.
- **Cards:** ~14–18px radius, 1px hairline border (`--line`), soft shadow; hover lifts border
  to brand. Chips/badges: pill or 5–8px radius, mono text.
- **Layout:** 252px sidebar; content max‑widths ~1000–1220px centred; generous gaps via
  flex/grid (never whitespace‑spaced siblings).

---

## 7. Non‑functional requirements

- **Security/governance:** default‑deny; RBAC enforced server‑side; segregation of duties;
  signed manifests; WORM evidence; hash‑chained audit; secrets in a vault; per‑engagement
  data isolation; multi‑tenant separation.
- **Isolation:** ephemeral runners, JIT creds, egress allow‑list to in‑scope only, kill‑switch.
- **AI safety:** minimise/redact content to Cohere; proposals only; every call audited;
  model output treated as untrusted data.
- **Accessibility:** keyboard nav (⌘K, Esc), focus rings, contrast across all three themes.
- **Auditability:** every state change is attributable (actor, time, hash) and immutable.

---

## 8. Out of scope for the prototype (build for production)

Real connector/Kali execution; OPA/Rego policy service; Entra OIDC + server RBAC; SIEM/SOAR
+ ITSM (Jira/ServiceNow) two‑way sync; WORM evidence store; true paginated PDF/DOCX report
rendering; entity‑graph & attack‑path visualisations; live Cohere copilot; i18n; full a11y audit.
