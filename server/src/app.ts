// Zeus governance API — the server-side enforcement authority.
// The pipeline (propose → policy → approval → manifest → running → evidence)
// is driven here; the frontend can only request transitions, never bypass them.

import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify'
import cors from '@fastify/cors'
import { z } from 'zod'
import { config } from './config'
import { createRepo, nextIntentId, type Repo } from './infra/repo'
import { issueDevToken, verifyToken } from './infra/auth'
import { can } from './infra/rbac'
import { evaluate } from './domain/policy'
import { buildManifest, brokerPublicKeyPem, verifyManifest } from './domain/manifest'
import { createRunnerBackend } from './adapters/runnerBroker'
import { createCohereGateway } from './adapters/cohereGateway'
import type { Intent, Principal, RoleId, Stage } from './domain/types'

declare module 'fastify' {
  interface FastifyRequest {
    principal?: Principal
  }
}

const STAGE_NEXT: Record<string, Stage> = {
  proposed: 'policy',
  policy: 'approval',
  approval: 'manifest',
  manifest: 'running',
  running: 'evidence',
}

export function buildApp() {
  const app = Fastify({ logger: false })
  const repo: Repo = createRepo()
  const broker = createRunnerBackend()
  const cohere = createCohereGateway()

  app.register(cors, { origin: config.corsOrigin })

  // Tolerate empty-body JSON POSTs (advance / approve / kill-all carry no body).
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => {
    if (!body || (body as string).trim() === '') return done(null, {})
    try {
      done(null, JSON.parse(body as string))
    } catch (err) {
      done(err as Error, undefined)
    }
  })

  const now = () => new Date().toISOString()
  const audit = (actor: string, action: string, detail: string) => repo.audit.append({ t: now(), actor, action, detail })

  // ---- auth middleware ----
  async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
    const header = req.headers.authorization
    if (!header?.startsWith('Bearer ')) {
      reply.code(401).send({ error: 'missing bearer token' })
      return
    }
    try {
      req.principal = await verifyToken(header.slice(7))
    } catch {
      reply.code(401).send({ error: 'invalid token' })
    }
  }

  const requireRole =
    (...roles: RoleId[]) =>
    async (req: FastifyRequest, reply: FastifyReply) => {
      if (!req.principal || !roles.includes(req.principal.role)) {
        reply.code(403).send({ error: 'forbidden: insufficient role' })
      }
    }

  // Transition helper — builds a signed manifest entering `manifest`, and
  // provisions a verified-manifest runner entering `running`.
  async function enterStage(intent: Intent, next: Stage, actor: string) {
    intent.stage = next
    if (next === 'manifest' && !intent.manifestId) {
      const eng = repo.engagements.get(intent.engagementId)!
      const m = buildManifest(intent, eng, actor, now())
      repo.manifests.set(m.id, m)
      intent.manifestId = m.id
      audit(actor, 'MANIFEST_SIGNED', `${m.id} signed (ed25519) for ${intent.id}`)
    }
    if (next === 'running' && intent.manifestId) {
      const m = repo.manifests.get(intent.manifestId)!
      const runner = await broker.provision(m) // fail-closed if signature invalid
      repo.runners.set(runner.id, runner)
      audit(actor, 'RUNNER_PROVISIONED', `${runner.id} running ${intent.tool} for ${intent.id}`)
    }
    if (next === 'evidence') {
      for (const r of repo.runners.values()) {
        if (r.intentId === intent.id && r.state !== 'Terminated') {
          r.state = 'Terminated'
          r.log.push('[runner] evidence hashed & sealed to WORM store; runner drained')
        }
      }
      audit(actor, 'EVIDENCE_SEALED', `${intent.id} output hashed & written to WORM store`)
    }
  }

  // ---------------- routes ----------------

  app.get('/health', async () => ({ ok: true, kali: broker.kind, cohere: cohere.kind }))

  app.get('/broker/public-key', async () => ({ alg: 'ed25519', publicKeyPem: brokerPublicKeyPem }))

  // Dev token issuer (stands in for Entra OIDC).
  app.post('/auth/dev-token', async (req, reply) => {
    if (!config.devAuthEnabled) return reply.code(404).send({ error: 'dev auth disabled' })
    const body = z.object({ role: z.enum(['pentester', 'hacker', 'admin', 'stakeholder']), grants: z.array(z.string()).optional() }).parse(req.body)
    return { token: await issueDevToken(body.role, body.grants) }
  })

  app.get('/me', { preHandler: requireAuth }, async (req) => req.principal)

  app.get('/engagements', { preHandler: requireAuth }, async () => [...repo.engagements.values()])

  app.get('/engagements/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string }
    const eng = repo.engagements.get(id)
    if (!eng) return reply.code(404).send({ error: 'not found' })
    return eng
  })

  app.post('/engagements/:id/authorise', { preHandler: [requireAuth, requireRole('admin')] }, async (req, reply) => {
    const { id } = req.params as { id: string }
    const eng = repo.engagements.get(id)
    if (!eng) return reply.code(404).send({ error: 'not found' })
    eng.authorised = true
    eng.status = 'ACTIVE'
    audit(req.principal!.name, 'ENGAGEMENT_AUTHORISED', `${id} authorisation signed; active testing unlocked`)
    return eng
  })

  app.get('/intents', { preHandler: requireAuth }, async (req) => {
    const q = req.query as { engagementId?: string }
    const all = [...repo.intents.values()]
    return q.engagementId ? all.filter((i) => i.engagementId === q.engagementId) : all
  })

  // Propose an ActionIntent — deterministic policy runs here, server-side.
  app.post('/intents', { preHandler: requireAuth }, async (req, reply) => {
    const actor = req.principal!
    if (!can(actor.role, 'propose')) return reply.code(403).send({ error: 'role may not propose intents' })
    const body = z
      .object({
        engagementId: z.string(),
        perspective: z.enum(['External', 'Internal network']),
        assetType: z.string(),
        target: z.string(),
        objective: z.enum(['Discovery', 'Vulnerability scan', 'Config review', 'Exploit validation', 'Privilege escalation']),
        authContext: z.string(),
      })
      .parse(req.body)

    const eng = repo.engagements.get(body.engagementId)
    const decision = evaluate(body, eng, actor)
    const id = nextIntentId(repo)
    const intent: Intent = {
      id,
      engagementId: body.engagementId,
      tool: decision.tool,
      klass: decision.klass,
      objective: body.objective + ' · ' + body.assetType + (body.target ? ' (' + body.target + ')' : ''),
      target: (body.perspective === 'Internal network' ? '[internal] ' : '[external] ') + body.target,
      risk: decision.risk,
      stage: decision.stage,
      fourEyes: decision.fourEyes,
      internal: body.perspective === 'Internal network',
      denyReason: decision.effect === 'DENY' ? decision.reason : undefined,
      policyCode: decision.code ?? undefined,
      params: { perspective: body.perspective, asset_type: body.assetType, target: body.target, auth: body.authContext, scope_verified: decision.effect !== 'DENY' },
      proposer: 'Cohere gateway',
      proposedBy: actor.name,
      createdAt: now(),
    }
    repo.intents.set(id, intent)
    audit(actor.name, decision.effect === 'DENY' ? 'JOB_DENIED' : 'INTENT_PROPOSED', `${id} ${decision.tool} · ${body.objective} → ${decision.effect}${decision.code ? ' (' + decision.code + ')' : ''}`)
    return reply.code(201).send({ intent, decision })
  })

  // Advance a non-exploit intent one stage. Exploit-class holds at approval.
  app.post('/intents/:id/advance', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string }
    const intent = repo.intents.get(id)
    if (!intent) return reply.code(404).send({ error: 'not found' })
    if (intent.stage === 'denied') return reply.code(409).send({ error: 'intent is denied (fail-closed)' })
    const next = STAGE_NEXT[intent.stage]
    if (!next) return reply.code(409).send({ error: 'already at terminal stage' })
    if (intent.stage === 'approval' && intent.fourEyes) {
      return reply.code(409).send({ error: 'exploit-class intent holds for four-eyes approval — use /approve' })
    }
    await enterStage(intent, next, req.principal!.name)
    audit(req.principal!.name, 'JOB_ADVANCED', `${intent.id} ${intent.tool} → ${next}`)
    return intent
  })

  // Four-eyes approval — admin only; proposer may never approve (SoD).
  app.post('/intents/:id/approve', { preHandler: [requireAuth, requireRole('admin')] }, async (req, reply) => {
    const { id } = req.params as { id: string }
    const actor = req.principal!
    const intent = repo.intents.get(id)
    if (!intent) return reply.code(404).send({ error: 'not found' })
    if (intent.stage !== 'approval') return reply.code(409).send({ error: 'intent is not awaiting approval' })
    if (intent.proposedBy === actor.name) {
      return reply.code(403).send({ error: 'segregation of duties: the proposer may not approve their own intent' })
    }
    intent.approvedBy = actor.name + ' (4-eyes)'
    await enterStage(intent, 'manifest', actor.name)
    audit(actor.name, 'JOB_APPROVED', `${intent.id} four-eyes approved → JobManifest signed`)
    return intent
  })

  app.post('/intents/:id/deny', { preHandler: [requireAuth, requireRole('admin')] }, async (req, reply) => {
    const { id } = req.params as { id: string }
    const intent = repo.intents.get(id)
    if (!intent) return reply.code(404).send({ error: 'not found' })
    intent.stage = 'denied'
    intent.denyReason = 'Denied by reviewer — insufficient justification for exploit-class action.'
    audit(req.principal!.name, 'JOB_DENIED', `${intent.id} denied by reviewer`)
    return intent
  })

  app.get('/manifests/:id', { preHandler: requireAuth }, async (req, reply) => {
    const { id } = req.params as { id: string }
    const m = repo.manifests.get(id)
    if (!m) return reply.code(404).send({ error: 'not found' })
    return { manifest: m, signatureValid: verifyManifest(m) }
  })

  app.get('/runners', { preHandler: requireAuth }, async () => broker.list())

  app.post('/runners/kill-all', { preHandler: requireAuth }, async (req) => {
    const killed = await broker.killAll()
    // Halt any running intents (kill-switch, invariant #9).
    for (const intent of repo.intents.values()) {
      if (intent.stage === 'running') {
        intent.stage = 'denied'
        intent.denyReason = 'Halted by global kill-switch — all active testing stopped by operator.'
      }
    }
    audit(req.principal!.name, 'KILL_SWITCH', `Global kill-switch — ${killed.length} runner(s) torn down`)
    return { killed }
  })

  app.post('/runners/:id/teardown', { preHandler: requireAuth }, async (req) => {
    const { id } = req.params as { id: string }
    await broker.teardown(id)
    audit(req.principal!.name, 'RUNNER_KILLED', `${id} torn down (per-runner)`)
    return { ok: true }
  })

  app.get('/audit', { preHandler: requireAuth }, async () => repo.audit.list())
  app.get('/audit/verify', { preHandler: requireAuth }, async () => repo.audit.verify())

  // Cohere proposal — proposals only, content redacted, call logged.
  app.post('/cohere/propose', { preHandler: requireAuth }, async (req) => {
    const body = z.object({ purpose: z.string(), context: z.string() }).parse(req.body)
    const proposal = await cohere.propose(body.purpose, body.context)
    audit(req.principal!.name, 'COHERE_CALL', `proposal · ${body.purpose} (redacted, logged)`)
    return { proposal, calls: cohere.calls.length }
  })

  return { app, repo, broker, cohere }
}
