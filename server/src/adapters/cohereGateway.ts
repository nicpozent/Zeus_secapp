// Cohere gateway (invariant #1 & #10; SDD §AI safety).
//
// All model access flows through here. The gateway MINIMISES/REDACTS content
// before any model call, returns PROPOSALS ONLY (never instructions/actions),
// and logs every call for the audit trail. Model output is untrusted data.
// A real gateway posts to config.cohereEndpoint with config.cohereKey; the
// simulated one answers from provided context so the flow works offline.

import { isSimulatedCohere } from '../config'

export interface CohereCall {
  t: string
  purpose: string
  redactions: number
  tokensIn: number
}

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi
const IPV4 = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g
const BEARER = /Bearer\s+[A-Za-z0-9._-]+/gi

export interface Redacted {
  text: string
  count: number
}

// Minimise + redact PII/secrets before anything leaves the trust boundary.
export function redact(input: string): Redacted {
  let count = 0
  const text = input
    .replace(BEARER, () => ((count++, '***redacted-token***')))
    .replace(EMAIL, () => ((count++, '***redacted-email***')))
    .replace(IPV4, () => ((count++, '***redacted-ip***')))
  return { text, count }
}

export interface CohereGateway {
  readonly kind: string
  readonly calls: CohereCall[]
  // Returns a proposal string only — callers must treat it as untrusted data.
  propose(purpose: string, context: string): Promise<string>
}

class SimulatedCohere implements CohereGateway {
  readonly kind = 'simulated'
  readonly calls: CohereCall[] = []

  async propose(purpose: string, context: string): Promise<string> {
    const r = redact(context)
    this.calls.push({ t: new Date().toISOString(), purpose, redactions: r.count, tokensIn: Math.ceil(r.text.length / 4) })
    return `[proposal · ${purpose}] Based on the minimised context (${r.count} redactions applied), Cohere suggests a bounded next step. This is a proposal only and must clear policy + four-eyes before any execution.`
  }
}

export function createCohereGateway(): CohereGateway {
  if (isSimulatedCohere()) return new SimulatedCohere()
  // A real HTTP-backed gateway would be constructed here.
  return new SimulatedCohere()
}
