import React, { useState, useEffect } from 'react'
import { DAFTAR_MATERI, DATA_MATERI } from './materiData'
import MateriContentRenderer from './MateriContentRenderer'
import {
  startOrGetMateriTimer,
  getRemainingSeconds,
  formatCountdown,
  syncTimerResetsFromSupabase,
} from '../../utils/timers'

function MateriSection({ onBack }) {
  // State materi aktif (null jika belum ada yang dipilih)
  const [selectedMateriId, setSelectedMateriId] = useState(null)
  const [remainingSec, setRemainingSec] = useState(() =>
    getRemainingSeconds(startOrGetMateriTimer())
  )

  useEffect(() => {
    let activeDeadline = startOrGetMateriTimer()
    const update = () => setRemainingSec(getRemainingSeconds(activeDeadline))
    update()
    syncTimerResetsFromSupabase().then((changed) => {
      if (changed) {
        activeDeadline = startOrGetMateriTimer()
        update()
      }
    })
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  }, [])

  const isExpired = remainingSec <= 0
  const isLowTime = remainingSec > 0 && remainingSec <= 120

  const daftarMateri = DAFTAR_MATERI
  const materiAktif = DATA_MATERI[selectedMateriId]

  return (
    <div className="h-dvh w-dvw bg-[#780000] flex items-center justify-center p-3 sm:p-5 font-sans relative overflow-hidden select-none touch-none">
      
      {/* TOMBOL KEMBALI UTAMA */}
      <button 
        onClick={() => {
          if (selectedMateriId) {
            setSelectedMateriId(null) // Jika sedang buka isi materi, kembali ke menu penuh
          } else {
            onBack() // Jika di menu penuh, kembali ke halaman awal
          }
        }}
        className="absolute top-3 left-4 sm:top-4 sm:left-5 z-30 text-white/80 hover:text-white transition-opacity cursor-pointer p-1"
        title="Kembali"
      >
        <svg className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      </button>

      {/* TIMER AKSES MATERI (15 MENIT) */}
      <div className="absolute top-3 right-4 sm:top-4 sm:right-5 z-30 select-none pointer-events-none">
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs font-black border shadow-md backdrop-blur-md ${
            isExpired
              ? 'bg-rose-900 border-rose-300 text-white'
              : isLowTime
                ? 'bg-rose-600 border-rose-200 text-white animate-pulse'
                : 'bg-[#003049]/90 border-amber-400/70 text-amber-200'
          }`}
        >
          <span>⏱️</span>
          <span>Materi:</span>
          <span className="font-mono tracking-wider">
            {isExpired ? '00:00' : formatCountdown(remainingSec)}
          </span>
        </div>
      </div>

      {/* CONTAINER LAYOUT BERJALAN DENGAN TRANSISI EFEK SLIDE & ZOOM */}
      <div className="w-full max-w-6xl flex items-center justify-center gap-4 sm:gap-6 z-10 my-auto h-[85vh]">
        
        {/* 
          ========================================================================
          PANEL 1: MENU LIST MATERI
          - Bergeser ke kiri dan menyusut sedikit ukurannya saat materi dipilih
          ========================================================================
        */}
        <div 
          className={`flex flex-col items-center justify-center transition-all duration-500 ease-in-out ${
            selectedMateriId 
              ? 'w-1/3 sm:w-2/5 scale-90 sm:scale-95 border-r border-red-500/20 pr-2 sm:pr-4' 
              : 'w-full max-w-4xl scale-100'
          }`}
        >
          {/* HEADER MENU */}
          <div className="text-center mb-3 sm:mb-4">
            <h1 className={`font-black text-white tracking-widest uppercase drop-shadow-md transition-all duration-300 ${
              selectedMateriId ? 'text-sm sm:text-base' : 'text-lg sm:text-2xl'
            }`}>
              MATERI PEMBELAJARAN
            </h1>
            {!selectedMateriId && (
              <p className="text-red-100 font-medium text-[10px] sm:text-xs mt-0.5">
                Pilih salah satu topik di bawah untuk membaca materi lengkap
              </p>
            )}
          </div>

          {/* GRID MENU LIST */}
          <div className={`w-full grid gap-2.5 sm:gap-3.5 items-center justify-center transition-all duration-500 ${
            selectedMateriId ? 'grid-cols-1 max-h-[65vh] overflow-y-auto touch-auto pr-1' : 'grid-cols-2 sm:grid-cols-3 max-h-[70vh]'
          }`}>
            {daftarMateri.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedMateriId(item.id)}
                className={`group bg-[#5c0000] hover:bg-[#4a0000] border rounded-xl p-2 sm:p-3 flex items-center gap-2 sm:gap-2.5 shadow-md transition-all duration-300 active:scale-95 cursor-pointer ${
                  selectedMateriId === item.id 
                    ? 'border-yellow-400 bg-[#4a0000] ring-2 ring-yellow-400/50 scale-102' 
                    : 'border-red-300/30 hover:border-yellow-400'
                }`}
              >
                {/* THUMBNAIL */}
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-lg flex-shrink-0 flex items-center justify-center p-1 overflow-hidden shadow-sm group-hover:scale-105 transition-transform">
                  <img src={item.img} alt={item.judul} className="w-full h-full object-contain" />
                </div>

                {/* JUDUL */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-white font-bold text-[10px] sm:text-xs leading-tight line-clamp-2 group-hover:text-yellow-300 transition-colors">
                    {item.judul}
                  </h2>
                </div>

                {/* PANAH */}
                <div className="text-red-300 group-hover:text-yellow-300 transition-colors flex-shrink-0">
                  <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 
          ========================================================================
          PANEL 2: FRAME KERTAS BINDER (ISI MATERI)
          - Efek Zoom-In Membesar (scale-0 -> scale-100)
          ========================================================================
        */}
        {selectedMateriId && materiAktif && (
          <div className="flex-1 h-full animate-zoom-in transition-all duration-500 transform origin-center">
            <div className="w-full h-full bg-white rounded-2xl shadow-2xl overflow-hidden flex border border-slate-200 relative z-10">
              
              {/* LUBANG BINDER KIRI */}
              <div className="w-7 sm:w-10 bg-slate-100 border-r border-slate-200 flex flex-col justify-around items-center py-4 flex-shrink-0">
                {[...Array(6)].map((_, index) => (
                  <div key={index} className="w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#780000] rounded-full shadow-inner" />
                ))}
              </div>

              {/* KERTAS ISI (BISA DI-SCROLL) */}
              <div className="flex-1 p-3 sm:p-5 overflow-y-auto touch-auto text-slate-800">
                
                {/* JUDUL MATERI AKTIF */}
                <h1 className="text-xs sm:text-base font-black text-[#003049] text-center mb-3 tracking-wide border-b-2 border-[#003049]/10 pb-2 sticky top-0 bg-white/95 backdrop-blur-sm z-10">
                  {materiAktif.judul}
                </h1>

                {/* RENDERING KONTEN */}
                <MateriContentRenderer materi={materiAktif} />

              </div>

            </div>
          </div>
        )}

      </div>

      {/* MODAL WAKTU AKSES MATERI HABIS */}
      {isExpired && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-sm w-full text-center shadow-2xl border-4 border-rose-500 flex flex-col items-center animate-scaleUp">
            <div className="w-12 h-12 rounded-full bg-rose-100 border-2 border-rose-400 text-rose-600 flex items-center justify-center text-2xl mb-2">
              ⏰
            </div>
            <h2 className="text-rose-700 font-black text-base sm:text-lg mb-1">
              Waktu Akses Materi Habis!
            </h2>
            <p className="text-slate-600 text-xs mb-4 leading-relaxed">
              Batas waktu <strong>15 menit</strong> untuk membaca materi pembelajaran telah berakhir.
            </p>
            <button
              onClick={() => onBack && onBack()}
              className="w-full py-2.5 px-5 rounded-full bg-[#003049] hover:bg-[#002233] text-white font-black text-xs uppercase tracking-wider shadow-lg active:scale-95 transition cursor-pointer"
            >
              Kembali ke Menu Utama
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

export default MateriSection