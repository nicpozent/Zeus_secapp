/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Zeus governance API. Unset → fully client-side (offline demo). */
  readonly VITE_ZEUS_API?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
