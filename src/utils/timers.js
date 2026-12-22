import { supabase } from '../lib/supabase'

export const DAY_GAME_DURATION_MS = 15 * 60 * 1000 // 15 menit untuk 5 game per hari
export const QUIZ_SESSION_DURATION_MS = 10 * 60 * 1000 // 10 menit per sesi Pre-Test / Post-Test
export const MATERI_DURATION_MS = 15 * 60 * 1000 // 15 menit akses materi

const QUIZ_SESSIONS = ['h1_pre', 'h1_post', 'h2_pre', 'h2_post']

function getNormalizedUser(explicitUser) {
  return (explicitUser || localStorage.getItem('anemia_username') || 'Siswa').trim().toLowerCase()
}

export function getDayTimerKey(dayLevel) {
  return `anemia_day_timer_${getNormalizedUser()}_day${dayLevel}_deadline`
}

export function getQuizSessionKeyFromCategory(category = '') {
  if (category.startsWith('h1_pretest')) return 'h1_pre'
  if (category.startsWith('h1_posttest')) return 'h1_post'
  if (category.startsWith('h2_pretest')) return 'h2_pre'
  if (category.startsWith('h2_posttest')) return 'h2_post'
  return category
}

export function getQuizTimerKey(sessionKey) {
  return `anemia_quiz_timer_${getNormalizedUser()}_${sessionKey}_deadline`
}

export function getMateriTimerKey() {
  return `anemia_materi_timer_${getNormalizedUser()}_deadline`
}

/** Mengambil atau memulai deadline timer 15 menit untuk akses materi. */
export function startOrGetMateriTimer() {
  const key = getMateriTimerKey()
  const existing = Number(localStorage.getItem(key))
  if (Number.isFinite(existing) && existing > 0) {
    return existing
  }
  const deadline = Date.now() + MATERI_DURATION_MS
  localStorage.setItem(key, String(deadline))
  return deadline
}

/** Mengambil deadline timer materi tanpa membuatnya jika belum dimulai. */
export function getMateriTimerDeadline() {
  const val = Number(localStorage.getItem(getMateriTimerKey()))
  return Number.isFinite(val) && val > 0 ? val : null
}

/** Mengambil atau memulai deadline timer 15 menit untuk Hari 1 atau Hari 2. */
export function startOrGetDayTimer(dayLevel) {
  const key = getDayTimerKey(dayLevel)
  const existing = Number(localStorage.getItem(key))
  if (Number.isFinite(existing) && existing > 0) {
    return existing
  }
  const deadline = Date.now() + DAY_GAME_DURATION_MS
  localStorage.setItem(key, String(deadline))
  return deadline
}

/** Mengambil deadline timer Hari tanpa membuatnya jika belum dimulai. */
export function getDayTimerDeadline(dayLevel) {
  const val = Number(localStorage.getItem(getDayTimerKey(dayLevel)))
  return Number.isFinite(val) && val > 0 ? val : null
}

/** Mengambil atau memulai deadline timer 10 menit untuk sesi Pre-Test / Post-Test. */
export function startOrGetQuizTimer(sessionKey) {
  const key = getQuizTimerKey(sessionKey)
  const existing = Number(localStorage.getItem(key))
  if (Number.isFinite(existing) && existing > 0) {
    return existing
  }
  const deadline = Date.now() + QUIZ_SESSION_DURATION_MS
  localStorage.setItem(key, String(deadline))
  return deadline
}

/** Mengambil deadline timer kuis tanpa membuatnya jika belum dimulai. */
export function getQuizTimerDeadline(sessionKey) {
  const val = Number(localStorage.getItem(getQuizTimerKey(sessionKey)))
  return Number.isFinite(val) && val > 0 ? val : null
}

/** Mengecek apakah seluruh 5 misi pada hari tertentu sudah selesai. */
export function areAllDayMissionsCompleted(dayLevel) {
  const keys = ['a', 'b', 'c', 'd', 'e']
  return keys.every(
    (k) => localStorage.getItem(`misi_h${dayLevel}_${k}_completed`) === 'true'
  )
}

export function getRemainingSeconds(deadline) {
  if (!deadline) return 0
  return Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
}

export function formatCountdown(totalSeconds) {
  const clamped = Math.max(0, Math.floor(totalSeconds))
  const mins = Math.floor(clamped / 60)
  const secs = clamped % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function parseTimerResets(rawValue) {
  if (!rawValue) return { global: {}, users: {} }
  try {
    const parsed = typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue
    return {
      global: parsed?.global && typeof parsed.global === 'object' ? parsed.global : {},
      users: parsed?.users && typeof parsed.users === 'object' ? parsed.users : {},
    }
  } catch {
    return { global: {}, users: {} }
  }
}

function clearIfStale(storageKey, durationMs, resetTs) {
  if (!resetTs) return false
  const deadline = Number(localStorage.getItem(storageKey))
  if (!Number.isFinite(deadline) || deadline <= 0) return false
  const startedAt = deadline - durationMs
  if (startedAt < resetTs) {
    localStorage.removeItem(storageKey)
    return true
  }
  return false
}

/** Menerapkan aturan reset dari app_settings (`timer_resets`) ke timer lokal user aktif. */
export function applyTimerResetsFromSetting(rawValue) {
  const data = parseTimerResets(rawValue)
  const userKey = getNormalizedUser()
  const g = data.global || {}
  const u = data.users?.[userKey] || {}

  const resetMateri = Math.max(Number(g.all) || 0, Number(g.materi) || 0, Number(u.all) || 0, Number(u.materi) || 0)
  const resetDay1 = Math.max(Number(g.all) || 0, Number(g.day1) || 0, Number(u.all) || 0, Number(u.day1) || 0)
  const resetDay2 = Math.max(Number(g.all) || 0, Number(g.day2) || 0, Number(u.all) || 0, Number(u.day2) || 0)
  const resetQuiz = Math.max(Number(g.all) || 0, Number(g.quiz) || 0, Number(u.all) || 0, Number(u.quiz) || 0)

  let changed = false
  if (clearIfStale(getMateriTimerKey(), MATERI_DURATION_MS, resetMateri)) changed = true
  if (clearIfStale(getDayTimerKey(1), DAY_GAME_DURATION_MS, resetDay1)) changed = true
  if (clearIfStale(getDayTimerKey(2), DAY_GAME_DURATION_MS, resetDay2)) changed = true
  QUIZ_SESSIONS.forEach((sess) => {
    if (clearIfStale(getQuizTimerKey(sess), QUIZ_SESSION_DURATION_MS, resetQuiz)) changed = true
  })
  return changed
}

/** Mengambil setting `timer_resets` dari Supabase dan membersihkan timer lokal yang sudah direset admin. */
export async function syncTimerResetsFromSupabase() {
  try {
    const { data } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', 'timer_resets')
      .maybeSingle()
    if (data?.value) {
      return applyTimerResetsFromSetting(data.value)
    }
  } catch (err) {
    console.error('Gagal sinkronisasi reset timer:', err.message)
  }
  return false
}

/** Menghapus timer di localStorage perangkat saat ini (untuk semua user atau user tertentu). */
export function clearLocalTimers(targetUser = 'all', scope = 'all') {
  const normalizedTarget = targetUser === 'all' ? 'all' : getNormalizedUser(targetUser)
  const matchesScope = (key) => {
    if (scope === 'all') return key.includes('_timer_') && key.endsWith('_deadline')
    if (scope === 'materi') return key.startsWith('anemia_materi_timer_')
    if (scope === 'day1') return key.startsWith('anemia_day_timer_') && key.endsWith('_day1_deadline')
    if (scope === 'day2') return key.startsWith('anemia_day_timer_') && key.endsWith('_day2_deadline')
    if (scope === 'quiz') return key.startsWith('anemia_quiz_timer_')
    return false
  }
  const matchesUser = (key) => {
    if (normalizedTarget === 'all') return true
    return key.includes(`_${normalizedTarget}_`)
  }
  Object.keys(localStorage).forEach((k) => {
    if (matchesScope(k) && matchesUser(k)) {
      localStorage.removeItem(k)
    }
  })
}

/** Mengirim perintah reset timer dari Admin ke Supabase agar berlaku di semua HP (atau siswa tertentu). */
export async function triggerRemoteTimerReset(targetUser = 'all', scope = 'all') {
  const now = Date.now()
  const { data: existing } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', 'timer_resets')
    .maybeSingle()

  const payload = parseTimerResets(existing?.value)
  if (targetUser === 'all') {
    payload.global[scope] = now
  } else {
    const uKey = getNormalizedUser(targetUser)
    if (!payload.users[uKey]) payload.users[uKey] = {}
    payload.users[uKey][scope] = now
  }

  const { error } = await supabase
    .from('app_settings')
    .upsert({ key: 'timer_resets', value: JSON.stringify(payload) })
  if (error) throw error

  clearLocalTimers(targetUser, scope)
  return now
}
