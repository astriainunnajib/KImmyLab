import 'server-only'
import { cookies } from 'next/headers'
import {
  createPayloadRequest,
  getPayload,
  logoutOperation,
  refreshOperation,
  type AuthCollectionSlug,
} from 'payload'
import config from '@payload-config'
import { isGrade, isSchoolType, type Grade, type SchoolType } from './student-options'

const sessionCookie = 'app-session'
const preview = Boolean(process.env.FIGMA_PUBLIC_URL?.startsWith('https://'))
const cookieOptions = {
  httpOnly: true,
  secure: preview || process.env.NODE_ENV === 'production',
  sameSite: preview ? ('none' as const) : ('lax' as const),
  partitioned: preview,
  path: '/',
}

const hasFigmaPayloadEnv = () => Boolean(process.env.FIGMA_EID)

async function setSession(token: string, maxAge: number) {
  ;(await cookies()).set(sessionCookie, token, { ...cookieOptions, maxAge })
}

export function createAppAuth(appUserCollection: AuthCollectionSlug) {
  async function resolve() {
    if (!hasFigmaPayloadEnv()) return null
    const token = (await cookies()).get(sessionCookie)?.value
    if (!token) return null
    const payload = await getPayload({ config })
    const headers = new Headers({ Authorization: `JWT ${token}` })
    const { user } = await payload.auth({ headers })
    return user?.collection === appUserCollection ? { payload, user, headers } : null
  }

  return {
    async currentUser() {
      const session = await resolve()
      const user = session?.user
      if (
        !user ||
        !('name' in user) ||
        typeof user.name !== 'string' ||
        !('grade' in user) ||
        !isGrade(user.grade) ||
        !('schoolType' in user) ||
        !isSchoolType(user.schoolType)
      )
        return null
      return { name: user.name, grade: user.grade, schoolType: user.schoolType }
    },
    async signup(data: {
      name: string
      email: string
      password: string
      schoolType: SchoolType
      grade: Grade
    }) {
      if (!hasFigmaPayloadEnv()) return
      const payload = await getPayload({ config })
      await payload.create({
        collection: appUserCollection,
        data,
        context: { studentSignup: true },
        overrideAccess: false,
        depth: 0,
      })
    },
    async login(email: string, password: string) {
      if (!hasFigmaPayloadEnv()) return false
      const payload = await getPayload({ config })
      const { token, exp } = await payload.login({
        collection: appUserCollection,
        data: { email, password },
        overrideAccess: false,
        depth: 0,
      })
      if (!token || !exp) return false
      await setSession(token, Math.max(0, exp - Math.floor(Date.now() / 1000)))
      return true
    },
    async refresh() {
      const session = await resolve()
      if (!session) return false
      const { payload, user, headers } = session
      const req = await createPayloadRequest({ payload, user, req: { headers } })
      const { refreshedToken, exp } = await refreshOperation({
        collection: payload.collections[appUserCollection],
        req,
      })
      await setSession(refreshedToken, Math.max(0, exp - Math.floor(Date.now() / 1000)))
      return true
    },
    async logout() {
      try {
        const session = await resolve()
        if (session) {
          const { payload, user, headers } = session
          const req = await createPayloadRequest({ payload, user, req: { headers } })
          await logoutOperation({ collection: payload.collections[appUserCollection], req })
        }
      } finally {
        await setSession('', 0)
      }
    },
  }
}

export const studentAuth = createAppAuth('users')
