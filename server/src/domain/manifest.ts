// Signed JobManifest (invariant #4/#9; SDD §2.1 "manifest" stage).
//
// A JobManifest is the ONLY thing a runner will execute. It is immutable and
// cryptographically signed by the broker with an ed25519 key. A runner (or an
// auditor) verifies the signature over the canonical body before anything runs;
// egress is pinned to the in-scope allow-list at manifest-build time.

import { generateKeyPairSync, sign as cryptoSign, verify as cryptoVerify } from 'node:crypto'
import type { Engagement, Intent, JobManifest } from './types'

// Broker signing keypair. In production the private key lives in a vault / HSM
// and only its public half is distributed to verifiers. Generated per-process
// here for the dev/simulated broker.
const { privateKey, publicKey } = generateKeyPairSync('ed25519')

export const brokerPublicKeyPem = publicKey.export({ type: 'spki', format: 'pem' }).toString()

// Canonical serialization: stable key order so the signature is deterministic.
function canonical(body: Omit<JobManifest, 'signature' | 'alg'>): string {
  return JSON.stringify(body, Object.keys(body).sort())
}

export function buildManifest(intent: Intent, eng: Engagement, issuer: string, issuedAt: string): JobManifest {
  const body: Omit<JobManifest, 'signature' | 'alg'> = {
    id: 'JM-' + intent.id.replace(/^AI-/, ''),
    intentId: intent.id,
    engagementId: intent.engagementId,
    tool: intent.tool,
    klass: intent.klass,
    target: intent.target,
    params: intent.params,
    // Egress pinned to in-scope hosts only (invariant #9).
    egress: eng.inScope,
    issuedAt,
    issuer,
  }
  // ed25519 requires the one-shot API with a null digest algorithm.
  const signature = cryptoSign(null, Buffer.from(canonical(body)), privateKey).toString('base64')
  return { ...body, signature, alg: 'ed25519' }
}

export function verifyManifest(manifest: JobManifest): boolean {
  const { signature, alg, ...body } = manifest
  if (alg !== 'ed25519') return false
  try {
    return cryptoVerify(null, Buffer.from(canonical(body)), publicKey, Buffer.from(signature, 'base64'))
  } catch {
    return false
  }
}
