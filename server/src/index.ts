import { buildApp } from './app'
import { config } from './config'

const { app } = buildApp()

app
  .listen({ port: config.port, host: config.host })
  .then(() => {
    // eslint-disable-next-line no-console
    console.log(`Zeus governance API listening on http://${config.host}:${config.port}`)
    if (config.jwtSecret.startsWith('dev-only')) {
      console.log('⚠  Using the dev JWT secret. Set ZEUS_JWT_SECRET (and Entra OIDC) for production.')
    }
  })
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
