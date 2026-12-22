import React, { useState, useEffect } from 'react'
import {
  startOrGetDayTimer,
  getRemainingSeconds,
  formatCountdown,
  areAllDayMissionsCompleted,
  syncTimerResetsFromSupabase,
} from '../../utils/timers'

/**
 * Menampilkan badge timer 15 menit per hari secara konsisten di seluruh Misi Harian & 5 game,
 * serta modal blokir jika waktu 15 menit habis sebelum semua 5 misi selesai.
 */
export default function DayTimerHUD({ dayLevel, isPlayingGame, currentMissionKey, onExitToMenu }) {
  const [remainingSec, setRemainingSec] = useState(() => {
    const deadline = startOrGetDayTimer(dayLevel)
    return getRemainingSeconds(deadline)
  })
  const [allDone, setAllDone] = useState(() => areAllDayMissionsCompleted(dayLevel))

  useEffect(() => {
    let activeDeadline = startOrGetDayTimer(dayLevel)
    const update = () => {
      setRemainingSec(getRemainingSeconds(activeDeadline))
      setAllDone(areAllDayMissionsCompleted(dayLevel))
    }
    update()
    syncTimerResetsFromSupabase().then((changed) => {
      if (changed) {
        activeDeadline = startOrGetDayTimer(dayLevel)
        update()
      }
    })
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [dayLevel])

  const isCurrentMissionDone =
    currentMissionKey &&
    localStorage.getItem(`misi_h${dayLevel}_${currentMissionKey}_completed`) === 'true'
  const isExpired = remainingSec <= 0 && !allDone
  const isLowTime = remainingSec > 0 && remainingSec <= 120

  return (
    <>
      {/* BADGE HITUNG MUNDUR FLOATING */}
      <div className="fixed top-12 left-2.5 sm:top-13 sm:left-4 z-40 pointer-events-none select-none">
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-black border shadow-lg backdrop-blur-md transition-colors ${
            allDone
              ? 'bg-emerald-900/90 border-emerald-400 text-emerald-100'
              : isExpired
                ? 'bg-rose-900/95 border-rose-400 text-rose-100'
                : isLowTime
                  ? 'bg-rose-600/95 border-rose-200 text-white animate-pulse'
                  : 'bg-[#001E30]/90 border-amber-400/70 text-amber-200'
          }`}
        >
          <span>⏱️</span>
          <span>Hari {dayLevel}:</span>
          <span className="font-mono tracking-wider">
            {allDone ? 'Tuntas ✓' : isExpired ? '00:00' : formatCountdown(remainingSec)}
          </span>
        </div>
      </div>

      {/* MODAL WAKTU HABIS SAAT SEDANG MEMAINKAN GAME */}
      {isPlayingGame && isExpired && !isCurrentMissionDone && (
        <div className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full text-center shadow-2xl border-4 border-rose-500 flex flex-col items-center animate-scaleUp">
            <div className="w-12 h-12 rounded-full bg-rose-100 border-2 border-rose-400 text-rose-600 flex items-center justify-center text-2xl mb-2">
              ⏰
            </div>
            <h2 className="text-rose-700 font-black text-base sm:text-lg mb-1">
              Waktu Bermain Hari {dayLevel} Habis!
            </h2>
            <p className="text-slate-600 text-xs mb-4 leading-relaxed">
              Batas waktu <strong>15 menit</strong> untuk menyelesaikan seluruh 5 misi di Hari {dayLevel} telah berakhir.
            </p>
            <button
              onClick={() => onExitToMenu && onExitToMenu()}
              className="w-full py-2.5 px-5 rounded-full bg-[#003049] hover:bg-[#002233] text-white font-black text-xs uppercase tracking-wider shadow-lg active:scale-95 transition cursor-pointer"
            >
              Kembali ke Menu Misi
            </button>
          </div>
        </div>
      )}
    </>
  )
}
