// Runner broker (invariant #9: ephemeral, isolated Kali runners + kill-switch).
//
// This is the seam where real execution plugs in. `RunnerBackend` is the
// interface; `SimulatedBackend` fakes an ephemeral runner lifecycle so the whole
// pipeline is exercisable without infrastructure. A real backend (Azure
// Container Instances / AKS jobs / a warm kali-rolling pool) implements the same
// interface: provision from a signed manifest, stream logs, tear down, seal
// evidence. Nothing here ever runs a shell from model output — only a verified
// JobManifest is accepted.

import type { JobManifest, Runner } from '../domain/types'
import { verifyManifest } from '../domain/manifest'
import { isSimulatedKali } from '../config'

export interface RunnerBackend {
  readonly kind: string
  provision(manifest: JobManifest): Promise<Runner>
  teardown(runnerId: string): Promise<void>
  killAll(): Promise<string[]> // returns ids of runners torn down
  get(runnerId: string): Runner | undefined
  list(): Runner[]
}

class SimulatedBackend implements RunnerBackend {
  readonly kind = 'simulated (kali-rolling)'
  private runners = new Map<string, Runner>()
  private seq = 0

  async provision(manifest: JobManifest): Promise<Runner> {
    // Fail-closed: refuse to run anything whose manifest signature doesn't verify.
    if (!verifyManifest(manifest)) {
      throw new Error('Refusing to provision — JobManifest signature failed verification.')
    }
    this.seq += 1
    const id = 'runner-' + this.seq.toString(16).padStart(4, '0')
    const runner: Runner = {
      id,
      intentId: manifest.intentId,
      image: 'kali-rolling:2026.1',
      state: 'Running',
      zone: manifest.egress.length ? 'egress: ' + manifest.egress.join(', ') : 'no egress',
      startedAt: new Date().toISOString(),
      log: [
        `[broker] verified manifest ${manifest.id} (ed25519 ok)`,
        `[runner] provisioned ephemeral ${id} for ${manifest.tool}`,
        `[runner] egress locked to scope allow-list (${manifest.egress.length} hosts)`,
        `[${manifest.tool}] executing against ${manifest.target}`,
      ],
    }
    this.runners.set(id, runner)
    return runner
  }

  async teardown(runnerId: string): Promise<void> {
    const r = this.runners.get(runnerId)
    if (r) r.state = 'Terminated'
  }

  async killAll(): Promise<string[]> {
    const killed: string[] = []
    for (const r of this.runners.values()) {
      if (r.state === 'Running' || r.state === 'Sealing evidence') {
        r.state = 'Terminated'
        killed.push(r.id)
      }
    }
    return killed
  }

  get(runnerId: string): Runner | undefined {
    return this.runners.get(runnerId)
  }

  list(): Runner[] {
    return [...this.runners.values()]
  }
}

// Factory — returns the simulated backend unless a real Kali endpoint is
// configured (a real HTTP-backed backend would be constructed here).
export function createRunnerBackend(): RunnerBackend {
  if (isSimulatedKali()) return new SimulatedBackend()
  // A real backend would be wired here from config.kaliEndpoint.
  return new SimulatedBackend()
}
