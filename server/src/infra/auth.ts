// Authentication. Dev issuer stands in for Azure Entra ID (OIDC) until the real
// IdP is wired; the verification path is identical, so swapping issuers is a
// config change. Tokens carry the persona (app-role) and granted capabilities.

import { SignJWT, jwtVerify } from 'jose'
import { config } from '../config'
import type { Principal, RoleId } from '../domain/types'

const secret = new TextEncoder().encode(config.jwtSecret)

const DEV_USERS: Record<RoleId, { sub: string; name: string; grants: string[] }> = {
  pentester: { sub: 'u-oh', name: 'Omar Haddad', grants: [] },
  hacker: { sub: 'u-en', name: 'Erik Nilsson', grants: ['Internal-network testing', 'Exploit validation'] },
  admin: { sub: 'u-as', name: 'Anna Svensson', grants: [] },
  stakeholder: { sub: 'u-jf', name: 'Johan Falk', grants: [] },
}

export async function issueDevToken(role: RoleId, extraGrants: string[] = []): Promise<string> {
  const u = DEV_USERS[role]
  return new SignJWT({ name: u.name, role, grants: [...u.grants, ...extraGrants] })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(u.sub)
    .setIssuer(config.jwtIssuer)
    .setAudience(config.jwtAudience)
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(secret)
}

export async function verifyToken(token: string): Promise<Principal> {
  const { payload } = await jwtVerify(token, secret, {
    issuer: config.jwtIssuer,
    audience: config.jwtAudience,
  })
  return {
    sub: String(payload.sub),
    name: String(payload.name ?? payload.sub),
    role: payload.role as RoleId,
    grants: Array.isArray(payload.grants) ? (payload.grants as string[]) : [],
  }
}
