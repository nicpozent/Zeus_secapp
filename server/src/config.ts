// Runtime configuration. In production these come from the environment / a
// secrets vault; sane dev defaults are provided so the service runs locally.

export const config = {
  port: Number(process.env.PORT ?? 8787),
  host: process.env.HOST ?? '127.0.0.1',
  corsOrigin: process.env.CORS_ORIGIN ?? true, // reflect origin in dev

  // Auth. In production, ZEUS_JWT_SECRET is a vault secret and issuer/audience
  // point at Azure Entra ID (OIDC). The dev token issuer below stands in for
  // Entra while the real IdP integration is wired.
  jwtSecret: process.env.ZEUS_JWT_SECRET ?? 'dev-only-insecure-secret-change-me',
  jwtIssuer: process.env.ZEUS_JWT_ISSUER ?? 'zeus-dev',
  jwtAudience: process.env.ZEUS_JWT_AUDIENCE ?? 'zeus-api',
  devAuthEnabled: (process.env.ZEUS_DEV_AUTH ?? 'true') === 'true',

  // Adapter backends. Simulated unless a real endpoint + creds are supplied.
  kaliEndpoint: process.env.ZEUS_KALI_ENDPOINT ?? '',
  cohereEndpoint: process.env.ZEUS_COHERE_ENDPOINT ?? '',
  cohereKey: process.env.ZEUS_COHERE_KEY ?? '',
} as const

export const isSimulatedKali = () => !config.kaliEndpoint
export const isSimulatedCohere = () => !config.cohereKey
