import type { User } from '#auth-utils'

declare module 'h3' {
  interface H3EventContext {
    /** Set by server/middleware/admin.ts on /api/admin/** routes. */
    admin?: User
  }
}

export {}
