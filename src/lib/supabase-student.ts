import 'server-only'
import { createServerClient, type CookieMethodsServer } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { projectId, publicAnonKey } from '../../utils/supabase/info'
import { isGrade, isSchoolType } from './student-options'

const url = `https://${projectId}.supabase.co`

export function temporaryStudentClient() {
  return createClient(url, publicAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}

export const isStudentSessionCookie = (name: string) =>
  name === 'kimylab-student' || /^kimylab-student\.\d+$/.test(name)

export function makeStudentClient(cookieMethods: CookieMethodsServer, recovery = false) {
  const preview =
    process.env.NODE_ENV === 'development' && process.env.FIGMA_PUBLIC_URL?.startsWith('https://')
  const name = recovery ? 'kimylab-recovery' : 'kimylab-student'
  return createServerClient(url, publicAnonKey, {
    cookieOptions: {
      name,
      httpOnly: true,
      secure: Boolean(preview) || process.env.NODE_ENV === 'production',
      sameSite: preview ? 'none' : 'lax',
      partitioned: Boolean(preview),
      path: '/',
      ...(recovery ? { maxAge: 15 * 60 } : {}),
    },
    cookies: cookieMethods,
  })
}

export async function studentClient(writable = false, recovery = false) {
  const store = await cookies()
  return makeStudentClient(
    {
      getAll: () =>
        store
          .getAll()
          .filter(({ name }) =>
            recovery ? name.startsWith('kimylab-recovery') : isStudentSessionCookie(name),
          ),
      setAll: (entries) => {
        if (writable) for (const entry of entries) store.set(entry.name, entry.value, entry.options)
      },
    },
    recovery,
  )
}

export async function currentSupabaseStudent() {
  if (!(await cookies()).getAll().some(({ name }) => isStudentSessionCookie(name))) return null
  const client = await studentClient()
  const {
    data: { user },
  } = await client.auth.getUser()
  if (!user) return null
  const { name, grade, schoolType } = user.user_metadata
  return {
    name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : 'Siswa',
    grade: isGrade(grade) ? grade : ('10' as const),
    schoolType: isSchoolType(schoolType) ? schoolType : ('SMA' as const),
  }
}
