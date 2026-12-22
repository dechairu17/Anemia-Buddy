export const DAY_GAME_DURATION_MS = 15 * 60 * 1000 // 15 menit untuk 5 game per hari
export const QUIZ_SESSION_DURATION_MS = 10 * 60 * 1000 // 10 menit per sesi Pre-Test / Post-Test
export const MATERI_DURATION_MS = 15 * 60 * 1000 // 15 menit akses materi

function getNormalizedUser() {
  return (localStorage.getItem('anemia_username') || 'Siswa').trim().toLowerCase()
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
