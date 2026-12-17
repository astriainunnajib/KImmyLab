import { studentAuth } from '@/lib/app-auth'
import { isGrade, isSchoolType } from '@/lib/student-options'
import { studentClient, temporaryStudentClient } from '@/lib/supabase-student'

const reply = (message?: string, status = 200) =>
  Response.json(message ? { message } : { ok: true }, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
const validPassword = (password: string) =>
  password.length >= 8 && new TextEncoder().encode(password).length <= 72
const invalidToken =
  'Nama, email, atau token tidak cocok, sudah kedaluwarsa, atau langganan belum aktif.'
const providerUnavailable = (error: { status?: number }) =>
  error.status === 0 || Number(error.status) >= 500

async function finishSignIn() {
  // A previous legacy identity must not reappear when the Supabase session expires.
  await studentAuth.logout().catch(() => undefined)
  return reply()
}

export async function POST(request: Request) {
  if (
    request.headers.get('sec-fetch-site') === 'cross-site' ||
    !request.headers.get('content-type')?.startsWith('application/json')
  ) {
    return reply('Permintaan tidak dapat diproses.', 403)
  }
  const body: unknown = await request.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body))
    return reply('Permintaan tidak valid.', 400)
  const data = body as Record<string, unknown>
  const field = (key: string) => (typeof data[key] === 'string' ? data[key] : '')
  const intent = field('intent')
  const email = field('email').trim().toLowerCase()
  const password = field('password')
  const name = field('name').trim()
  const absolute = process.env.NEXT_PUBLIC_SITE_URL

  try {
    if (intent === 'logout') {
      const client = await studentClient(true)
      const { error } = await client.auth.signOut({ scope: 'local' })
      await studentAuth.logout()
      return error && error.code !== 'session_not_found'
        ? reply('Sesi belum dapat ditutup. Coba lagi.', 503)
        : reply()
    }

    if (intent === 'reset') {
      const tokenHash = field('tokenHash')
      const code = field('code')
      if (!validPassword(password))
        return reply('Gunakan kata sandi baru 8–72 karakter (maksimal 72 byte).', 400)
      if (!(tokenHash || code) || (tokenHash || code).length > 512)
        return reply('Tautan reset tidak valid. Minta tautan baru.', 400)
      const recovery = tokenHash ? temporaryStudentClient() : await studentClient(true, true)
      const verified = tokenHash
        ? await recovery.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' })
        : await recovery.auth.exchangeCodeForSession(code)
      if (verified.error && providerUnavailable(verified.error))
        return reply('Layanan pemulihan belum tersedia. Coba lagi nanti.', 503)
      if (verified.error || !verified.data.session)
        return reply('Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru.', 400)
      const { error } = await recovery.auth.updateUser({ password })
      await recovery.auth.signOut({ scope: error ? 'local' : 'global' })
      return error
        ? reply(
            'Kata sandi tidak dapat disimpan. Gunakan kata sandi berbeda dan minta tautan baru.',
            400,
          )
        : reply()
    }

    if (!['login', 'signup', 'forgot', 'send-token', 'subscriber'].includes(intent))
      return reply('Permintaan tidak valid.', 400)
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return reply('Masukkan alamat email yang valid.', 400)

    if (intent === 'forgot') {
      if (!absolute) return reply('Layanan pemulihan belum tersedia.', 503)
      const client = await studentClient(true, true)
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: new URL('/dashboard/reset-kata-sandi', absolute).href,
      })
      if (error && (error.status === 429 || providerUnavailable(error)))
        return reply(
          'Email belum dapat dikirim sekarang. Coba lagi nanti.',
          error.status === 429 ? 429 : 503,
        )
      return reply('Jika email terdaftar, tautan reset akan dikirim. Periksa juga folder spam.')
    }

    if (intent === 'send-token') {
      const { error } = await temporaryStudentClient().auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false },
      })
      if (error && (error.status === 429 || providerUnavailable(error)))
        return reply(
          'Token belum dapat dikirim sekarang. Coba lagi nanti.',
          error.status === 429 ? 429 : 503,
        )
      return reply(
        'Jika akun terdaftar, periksa email untuk token sekali pakai. Hanya akun pelanggan aktif yang dapat masuk lewat token.',
      )
    }

    if (intent === 'subscriber') {
      const token = field('token').trim()
      if (name.length < 2 || name.length > 80 || !/^\d{6,10}$/.test(token))
        return reply('Isi nama lengkap dan token angka dari email.', 400)
      const temporary = temporaryStudentClient()
      const { data: verified, error } = await temporary.auth.verifyOtp({
        email,
        token,
        type: 'email',
      })
      const registeredName =
        verified.user?.app_metadata.subscriber_name ?? verified.user?.user_metadata.name
      const normalize = (text: string) =>
        text.trim().replace(/\s+/g, ' ').toLocaleLowerCase('id-ID')
      if (error?.status === 429) return reply('Terlalu banyak percobaan. Coba lagi nanti.', 429)
      if (error && providerUnavailable(error))
        return reply('Layanan token belum tersedia. Coba lagi nanti.', 503)
      if (error || !verified.session) return reply(invalidToken, 401)
      if (
        verified.user?.app_metadata.subscription_active !== true ||
        typeof registeredName !== 'string' ||
        normalize(registeredName) !== normalize(name)
      ) {
        await temporary.auth.signOut({ scope: 'local' })
        return reply(invalidToken, 401)
      }
      const client = await studentClient(true)
      const { error: sessionError } = await client.auth.setSession(verified.session)
      return sessionError ? reply('Sesi belum dapat dibuka. Coba lagi.', 503) : finishSignIn()
    }

    if (!validPassword(password))
      return reply('Masukkan kata sandi 8–72 karakter (maksimal 72 byte).', 400)
    const client = await studentClient(true)
    if (intent === 'signup') {
      const { schoolType, grade } = data
      const schoolName = field('schoolName').trim()
      if (name.length < 2 || name.length > 80 || !isGrade(grade) || !isSchoolType(schoolType)) {
        return reply('Isi nama, pilih SMA atau SMK, dan pilih kelas 10, 11, atau 12.', 400)
      }
      if (data.schoolName !== undefined && (schoolName.length < 2 || schoolName.length > 120)) {
        return reply('Isi asal sekolah dengan 2–120 karakter.', 400)
      }
      const { data: account, error } = await client.auth.signUp({
        email,
        password,
        options: { data: { name, grade, schoolType, ...(schoolName ? { schoolName } : {}) } },
      })
      if (error) {
        if (error.status === 429 || error.code === 'over_email_send_rate_limit')
          return reply(
            'Batas percobaan pendaftaran tercapai. Tunggu beberapa saat sebelum mencoba lagi.',
            429,
          )
        if (error.code === 'weak_password')
          return reply(
            'Kata sandi belum memenuhi syarat keamanan. Gunakan kata sandi yang lebih panjang dan sulit ditebak.',
            400,
          )
        if (error.code === 'email_address_invalid' || error.code === 'email_address_not_authorized')
          return reply(
            'Alamat email ini tidak dapat menerima konfirmasi. Periksa alamatnya atau gunakan email lain.',
            400,
          )
        if (
          providerUnavailable(error) ||
          error.code === 'signup_disabled' ||
          error.code === 'email_provider_disabled'
        )
          return reply('Pendaftaran akun sedang tidak tersedia. Coba lagi nanti.', 503)
        return reply(
          'Pendaftaran belum dapat diproses. Periksa kembali data yang kamu isi dan coba lagi.',
          400,
        )
      }
      return account.session
        ? finishSignIn()
        : reply('Periksa email untuk konfirmasi akun, lalu masuk dengan kata sandi.')
    }
    const { error } = await client.auth.signInWithPassword({ email, password })
    if (!error) return finishSignIn()
    if (error.code === 'email_not_confirmed')
      return reply('Konfirmasi email akunmu sebelum masuk.', 403)
    if (error.status === 429) return reply('Terlalu banyak percobaan. Coba lagi nanti.', 429)
    if (providerUnavailable(error))
      return reply('Layanan akun belum tersedia. Coba lagi nanti.', 503)
    return reply('Email atau kata sandi tidak cocok.', 401)
  } catch {
    return reply('Layanan akun belum tersedia. Coba lagi nanti.', 503)
  }
}
