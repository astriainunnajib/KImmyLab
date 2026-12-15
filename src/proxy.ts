import { NextResponse, type NextRequest } from 'next/server'
import { isStudentSessionCookie, makeStudentClient } from '@/lib/supabase-student'

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  if (!request.cookies.getAll().some(({ name }) => isStudentSessionCookie(name))) return response
  const client = makeStudentClient({
    getAll: () => request.cookies.getAll().filter(({ name }) => isStudentSessionCookie(name)),
    setAll: (entries, headers) => {
      for (const { name, value } of entries) request.cookies.set(name, value)
      response = NextResponse.next({ request })
      for (const [name, value] of Object.entries(headers ?? {})) response.headers.set(name, value)
      for (const { name, value, options } of entries) response.cookies.set(name, value, options)
    },
  })
  await client.auth.getClaims()
  return response
}

export const config = { matcher: '/dashboard' }
