# Zeus Governance API (server)

The **server-side enforcement authority** for the Zeus control plane. The frontend
(`../app`) can *request* pipeline transitions, but it can never bypass them — every
governance decision is made here, deterministically, before any human or runner acts.

This closes the core gap from the UI-only build: the invariants are no longer merely
*demonstrated* in the browser, they are *enforced* server-side (CLAUDE.md: "RBAC
enforced server-side, not just in the UI").

## Run

```bash
npm install
npm run dev        # tsx watch, listens on http://127.0.0.1:8787
npm test           # vitest — scope / policy / audit / manifest
npm run build      # tsc → dist/
```

Then run the frontend in **live mode** so its governance actions hit this server:

```bash
cd ../app
VITE_ZEUS_API=http://127.0.0.1:8787 npm run dev
```

With `VITE_ZEUS_API` unset the frontend stays fully client-side (the offline demo).

## What is enforced here

| Invariant | Where |
|---|---|
| **Default-deny / fail-closed** | `domain/policy.ts` — every ALLOW path is explicit |
| **Deterministic policy before humans** | `evaluate()` runs on `POST /intents`, before any approval |
| **Scope is law** (host / `*.wildcard` / CIDR) | `domain/scope.ts` |
| **Four-eyes for exploit-class** | policy returns `HOLD`; only `POST /intents/:id/approve` clears it |
| **Segregation of duties** | proposer ≠ approver; admins/stakeholders may not propose |
| **Signed JobManifest** | `domain/manifest.ts` — ed25519; a runner refuses an unverifiable manifest |
| **Ephemeral runners + kill-switch** | `adapters/runnerBroker.ts` |
| **Immutable hash-chained audit** | `domain/audit.ts` — real sha256 chain + `/audit/verify` |
| **AI = proposals only, redacted, logged** | `adapters/cohereGateway.ts` |

## Policy codes

`POL-AUTH` unauthorised engagement · `POL-01` out-of-scope · `POL-02` excluded/production
exploit-class · `POL-03` exploit-class requires grant + four-eyes · `POL-CAP` capability not
granted. These match the policy-as-code list surfaced in the UI.

## API

```
POST /auth/dev-token      { role }                  → { token }      (dev issuer; stands in for Entra OIDC)
GET  /me                                             → principal
GET  /engagements[/:id]
POST /engagements/:id/authorise                      (admin)
GET  /intents[?engagementId=]
POST /intents             { engagementId, perspective, assetType, target, objective, authContext }
                                                     → { intent, decision }   ← deterministic policy runs here
POST /intents/:id/advance                            walk one pipeline stage (holds at four-eyes)
POST /intents/:id/approve                            (admin; proposer≠approver) → signs manifest
POST /intents/:id/deny                               (admin)
GET  /manifests/:id                                  → { manifest, signatureValid }
GET  /broker/public-key                              → ed25519 verification key
GET  /runners     POST /runners/kill-all    POST /runners/:id/teardown
GET  /audit       GET  /audit/verify                 → { ok, brokenAt }
POST /cohere/propose      { purpose, context }       → redacted, logged proposal
```

## Architecture — adapter seams (where real infra plugs in)

The domain core (policy / scope / manifest / audit) is real and production-shaped. The parts
that need infrastructure are isolated behind interfaces with **simulated** implementations, so
the whole pipeline is exercisable offline:

- **`RunnerBackend`** (`adapters/runnerBroker.ts`) — swap `SimulatedBackend` for Azure Container
  Instances / AKS jobs / a warm `kali-rolling` pool. Contract: provision from a *verified* signed
  manifest, stream logs, tear down, seal evidence.
- **`CohereGateway`** (`adapters/cohereGateway.ts`) — swap for a real HTTP gateway to
  `config.cohereEndpoint`; the redaction + call-logging contract stays.
- **`Repo`** (`infra/repo.ts`) — in-memory now; a Postgres + WORM-object-store implementation
  satisfies the same shape.
- **Auth** (`infra/auth.ts`) — dev JWT issuer today; point issuer/audience at Azure Entra ID
  (OIDC) and the verification path is unchanged.

## Still requires real infrastructure (not simulable here)

Actual Kali execution, an Azure/Entra tenant, a live Cohere key, a real WORM store, and an
OPA/Rego bundle if you prefer Rego over the reference evaluator. Each has a seam above.
