/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STELLAR_PUBLIC_KEY: string
  readonly VITE_STELLAR_SECRET_PHRASE: string
  readonly VITE_CONTRACT_ADDRESS: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
