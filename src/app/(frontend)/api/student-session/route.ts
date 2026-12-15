import { studentAuth } from '@/lib/app-auth'
import { isGrade, isSchoolType } from '@/lib/student-options'

const failure = (message: string, status: number) => Response.json({ message }, { status })

export async function POST(request: Request) {
  if (
    request.headers.get('sec-fetch-site') === 'cross-site' ||
    !request.headers.get('content-type')?.startsWith('application/json')
  ) {
    return failure('Permintaan tidak dapat diproses.', 403)
  }
  const body: unknown = await request.json().catch(() => null)
  if (!body || typeof body !== 'object' || !('intent' in body))
    return failure('Permintaan tidak valid.', 400)
  if (body.intent === 'logout') {
    try {
      await studentAuth.logout()
    } catch {
      return failure('Sesi lokal ditutup, tetapi sesi server tidak dapat diperbarui.', 503)
    }
    return Response.json({ ok: true })
  }
  if (body.intent !== 'login' && body.intent !== 'signup')
    return failure('Permintaan tidak valid.', 400)
  const email =
    'email' in body && typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = 'password' in body && typeof body.password === 'string' ? body.password : ''
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < 8 ||
    password.length > 72 ||
    new TextEncoder().encode(password).length > 72
  ) {
    return failure('Masukkan email valid dan kata sandi 8–72 karakter.', 400)
  }
  if (body.intent === 'signup') {
    const name = 'name' in body && typeof body.name === 'string' ? body.name.trim() : ''
    const schoolType = 'schoolType' in body ? body.schoolType : null
    const grade = 'grade' in body ? body.grade : null
    if (name.length < 2 || name.length > 80 || !isSchoolType(schoolType) || !isGrade(grade)) {
      return failure('Isi nama, pilih SMA atau SMK, dan pilih kelas 10, 11, atau 12.', 400)
    }
    try {
      await studentAuth.signup({ name, email, password, schoolType, grade })
    } catch (error) {
      const status = error && typeof error === 'object' && 'status' in error ? error.status : null
      return status === 400 || status === 409
        ? failure('Akun tidak dapat dibuat. Jika email sudah terdaftar, pilih Masuk.', 400)
        : failure('Layanan akun belum bisa menyimpan pendaftaran. Coba lagi nanti.', 503)
    }
  }
  try {
    if (await studentAuth.login(email, password)) return Response.json({ ok: true })
    return failure('Email atau kata sandi tidak cocok.', 401)
  } catch (error) {
    const status = error && typeof error === 'object' && 'status' in error ? error.status : null
    if (status === 423 || status === 429)
      return failure('Terlalu banyak percobaan. Coba lagi nanti.', 429)
    if (status === 400 || status === 401 || status === 403)
      return failure('Email atau kata sandi tidak cocok.', 401)
    return failure('Layanan akun belum tersedia. Coba lagi nanti.', 503)
  }
}
