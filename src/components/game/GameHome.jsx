import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import {
  startOrGetDayTimer,
  getDayTimerDeadline,
  getRemainingSeconds,
  formatCountdown,
  areAllDayMissionsCompleted,
  applyTimerResetsFromSetting,
} from '../../utils/timers'

// IMPORT ASET GAMBAR
import bgMerah from '../../assets/6/6. game home - background merah.webp'
import jalanLevel from '../../assets/6/6. game home - jalan level.webp'
import titleLevel from '../../assets/6/6. game home - level.webp'
import btnLevel1 from '../../assets/6/6. game home - level 1.webp'
import btnLevel2 from '../../assets/6/6. game home - level 2.webp'
import imgGembok from '../../assets/6/6. game home - gembok.webp'

// Asset Profile Frame Pria & Wanita
import bgProfilPria from '../../assets/6/game home - profil pria.webp'
import bgProfilWanita from '../../assets/6/game home - profil wanita.webp'

const ALL_MISSION_IDS = [
  'misi_h1_a', 'misi_h1_b', 'misi_h1_c', 'misi_h1_d', 'misi_h1_e',
  'misi_h2_a', 'misi_h2_b', 'misi_h2_c', 'misi_h2_d', 'misi_h2_e'
]

function GameHome({ onBack, onSelectLevel }) {
  const username = localStorage.getItem('anemia_username') || 'Siswa'
  const isSameCacheOwner =
    (localStorage.getItem('anemia_cache_owner') || '').toLowerCase() === username.trim().toLowerCase()

  // INISIALISASI INSTAN DARI CACHE LOKAL AGAR SKOR & LEVEL LANGSUNG MUNCUL TANPA RELOADING LAMA
  const [isLevel2Unlocked, setIsLevel2Unlocked] = useState(() => {
    return isSameCacheOwner && localStorage.getItem('h2_game_enabled_cache') === 'true'
  })
  const [gender, setGender] = useState(() => {
    return (isSameCacheOwner && localStorage.getItem('anemia_gender')) || 'male'
  })
  const [totalScore, setTotalScore] = useState(() => {
    if (!isSameCacheOwner) return 0
    return ALL_MISSION_IDS.reduce((acc, mId) => {
      const s = Number(localStorage.getItem(`${mId}_score`) || 0)
      return acc + (Number.isFinite(s) ? s : 0)
    }, 0)
  })
  const [alertMessage, setAlertMessage] = useState('')
  const [day1Sec, setDay1Sec] = useState(() => {
    const dl = getDayTimerDeadline(1)
    return dl ? getRemainingSeconds(dl) : null
  })
  const [day2Sec, setDay2Sec] = useState(() => {
    const dl = getDayTimerDeadline(2)
    return dl ? getRemainingSeconds(dl) : null
  })

  useEffect(() => {
    loadGameHomeData()
    const tick = setInterval(() => {
      const dl1 = getDayTimerDeadline(1)
      const dl2 = getDayTimerDeadline(2)
      setDay1Sec(dl1 ? getRemainingSeconds(dl1) : null)
      setDay2Sec(dl2 ? getRemainingSeconds(dl2) : null)
    }, 1000)
    return () => clearInterval(tick)
  }, [])

  const loadGameHomeData = async () => {
    try {
      // JALANKAN SEMUA QUERY PARALEL AGAR TIDAK DELAY
      const [{ data: configRows }, { data: userData }, { data: scoreData, error: scoreError }] = await Promise.all([
        supabase.from('app_settings').select('key, value').in('key', ['h2_game_enabled', 'timer_resets']),
        supabase.from('game_users').select('username, gender').ilike('username', username).maybeSingle(),
        supabase.from('game_scores').select('kategori_game, skor').ilike('username', username)
      ])

      localStorage.setItem('anemia_cache_owner', (userData?.username || username).trim().toLowerCase())

      const h2Row = configRows?.find(r => r.key === 'h2_game_enabled')
      const resetRow = configRows?.find(r => r.key === 'timer_resets')
      if (resetRow?.value) {
        applyTimerResetsFromSetting(resetRow.value)
        const dl1 = getDayTimerDeadline(1)
        const dl2 = getDayTimerDeadline(2)
        setDay1Sec(dl1 ? getRemainingSeconds(dl1) : null)
        setDay2Sec(dl2 ? getRemainingSeconds(dl2) : null)
      }

      if (h2Row) {
        const unlocked = h2Row.value === true || h2Row.value === 'true'
        setIsLevel2Unlocked(unlocked)
        localStorage.setItem('h2_game_enabled_cache', unlocked ? 'true' : 'false')
      }

      if (userData?.gender) {
        const g = userData.gender.toLowerCase()
        setGender(g)
        localStorage.setItem('anemia_gender', g)
      }

      if (!scoreError && scoreData) {
        const map = {}
        scoreData.forEach((item) => {
          if (item.kategori_game) {
            if (map[item.kategori_game] === undefined || (item.skor || 0) > map[item.kategori_game]) {
              map[item.kategori_game] = item.skor || 0
            }
          }
        })
        // Gabungkan jika ada skor baru di localStorage yang sedang proses sinkron
        ALL_MISSION_IDS.forEach((mId) => {
          if (map[mId] !== undefined) {
            localStorage.setItem(`${mId}_completed`, 'true')
            localStorage.setItem(`${mId}_score`, map[mId].toString())
          }
        })
        const sumScore = Object.values(map).reduce((acc, curr) => acc + curr, 0)
        setTotalScore(sumScore)
      }
    } catch (err) {
      console.error('Gagal memuat data Game Home:', err.message)
    }
  }

  const handleLevelSelect = (levelNum) => {
    if (levelNum === 2 && !isLevel2Unlocked) {
      setAlertMessage('Level 2 belum dibuka oleh Admin!')
      setTimeout(() => setAlertMessage(''), 3000)
      return
    }
    startOrGetDayTimer(levelNum)
    onSelectLevel && onSelectLevel(levelNum)
  }

  return (
    <div 
      className="h-dvh w-dvw bg-cover bg-center bg-no-repeat relative overflow-hidden font-sans select-none touch-none flex flex-col items-center justify-between p-2 sm:p-4"
      style={{ backgroundImage: `url("${bgMerah}")` }}
    >
      {/* TOMBOL KEMBALI */}
      <button 
        onClick={onBack}
        className="absolute top-3 left-3 sm:top-4 sm:left-4 z-40 text-white/90 hover:text-white cursor-pointer p-1 transition-transform active:scale-90"
      >
        <svg className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      </button>

      {/* ALERT NOTIFIKASI PENGUNCIAN */}
      {alertMessage && (
        <div className="absolute top-2 z-50 bg-amber-400 text-slate-900 font-extrabold text-xs px-4 py-1.5 rounded-full shadow-lg animate-bounce">
          {alertMessage}
        </div>
      )}

      {/* HEADER PROFILE USER (NAMA | POIN) */}
      <div className="absolute -top-1 right-2 sm:top-0 sm:right-4 z-40">
        <div 
          className="relative w-64 sm:w-72 md:w-80 h-20 sm:h-24 md:h-26 bg-contain bg-no-repeat bg-right flex items-center justify-end pr-2 sm:pr-3.5 pl-8"
          style={{ backgroundImage: `url("${gender === 'female' ? bgProfilWanita : bgProfilPria}")` }}
        >
          {/* FORMAT TAMPILAN: NAMA | POIN */}
          <div className="flex items-center gap-1.5 sm:gap-2 pr-0.5 sm:pr-1">
            {/* NAMA SISWA DARI DATABASE */}
            <span className="text-[#8B0000] font-black text-xs sm:text-sm md:text-base truncate max-w-[90px] sm:max-w-[120px] md:max-w-[140px] uppercase drop-shadow-sm">
              {username}
            </span>

            {/* GARIS PEMISAH | */}
            <span className="text-[#003049] font-black text-xs sm:text-sm md:text-base opacity-40">
              |
            </span>

            {/* SKOR SISWA DARI DATABASE */}
            <span className="text-[#003049] font-extrabold text-xs sm:text-sm md:text-base whitespace-nowrap">
              {totalScore} PTS
            </span>
          </div>
        </div>
      </div>

      {/* TITLE LOGO "LEVEL" (LEBIH RAPAT KE ATAS) */}
      <div className="mt-1 sm:mt-2 z-20 flex-shrink-0">
        <img 
          src={titleLevel} 
          alt="LEVEL Title" 
          className="w-40 sm:w-52 md:w-60 object-contain pointer-events-none drop-shadow-lg"
        />
      </div>

      {/* MAP UTAMA: JALANAN + TOMBOL LEVEL (DINAIKKAN DENGAN MARGIN NEGATIF AGAR TERLIHAT SEMUA LEKUKANNYA) */}
      <div className="relative w-full max-w-2xl sm:max-w-3xl md:max-w-4xl h-[55vh] sm:h-[60vh] -mt-6 sm:-mt-8 mb-auto flex items-center justify-center">
        
        {/* GAMBAR JALANAN UTAMA */}
        <img 
          src={jalanLevel} 
          alt="Level Road" 
          className="w-full h-full object-contain pointer-events-none z-10"
        />

        {/* ================= LEVEL 1 (DI UJUNG JALAN KIRI) ================= */}
        <div className="absolute left-[20%] sm:left-[24%] top-[23%] sm:top-[20%] z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
          <button
            onClick={() => handleLevelSelect(1)}
            className="group relative cursor-pointer transition-transform hover:scale-110 active:scale-95 focus:outline-none"
          >
            <img 
              src={btnLevel1} 
              alt="Level 1" 
              className="w-24 sm:w-32 md:w-36 object-contain pointer-events-none drop-shadow-xl"
            />
          </button>
          {day1Sec !== null && (
            <span className={`mt-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black shadow border ${
              areAllDayMissionsCompleted(1)
                ? 'bg-emerald-600 text-white border-emerald-300'
                : day1Sec <= 0
                  ? 'bg-rose-700 text-white border-rose-300'
                  : 'bg-[#001E30]/90 text-amber-300 border-amber-400/70'
            }`}>
              ⏱️ {areAllDayMissionsCompleted(1) ? 'Tuntas' : day1Sec <= 0 ? 'Habis' : formatCountdown(day1Sec)}
            </span>
          )}
        </div>

        {/* ================= LEVEL 2 (DI UJUNG JALAN KANAN) ================= */}
        <div className="absolute right-[20%] sm:right-[24%] top-[23%] sm:top-[20%] z-20 translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
          <button
            onClick={() => handleLevelSelect(2)}
            className={`group relative transition-transform focus:outline-none ${
              isLevel2Unlocked ? 'cursor-pointer hover:scale-110 active:scale-95' : 'cursor-not-allowed'
            }`}
          >
            <img 
              src={btnLevel2} 
              alt="Level 2" 
              className="w-24 sm:w-32 md:w-36 object-contain pointer-events-none drop-shadow-xl"
            />

            {/* ASET RANTAI & GEMBOK (JIKA TERKUNCI) */}
            {!isLevel2Unlocked && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <img 
                  src={imgGembok} 
                  alt="Locked" 
                  className="w-16 sm:w-20 md:w-20 object-contain drop-shadow-2xl scale-110"
                />
              </div>
            )}
          </button>
          {isLevel2Unlocked && day2Sec !== null && (
            <span className={`mt-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black shadow border ${
              areAllDayMissionsCompleted(2)
                ? 'bg-emerald-600 text-white border-emerald-300'
                : day2Sec <= 0
                  ? 'bg-rose-700 text-white border-rose-300'
                  : 'bg-[#001E30]/90 text-amber-300 border-amber-400/70'
            }`}>
              ⏱️ {areAllDayMissionsCompleted(2) ? 'Tuntas' : day2Sec <= 0 ? 'Habis' : formatCountdown(day2Sec)}
            </span>
          )}
        </div>

      </div>

    </div>
  )
}

export default GameHome