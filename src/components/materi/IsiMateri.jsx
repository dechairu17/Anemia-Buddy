import React from 'react'
import { DATA_MATERI } from './materiData'
import MateriContentRenderer from './MateriContentRenderer'

function IsiMateri({ materiId, onBack }) {
  // Mengambil data berdasarkan ID
  const materiAktif = DATA_MATERI[materiId] || DATA_MATERI['pencegahan']

  return (
    /* 
      1. CONTAINER UTAMA:
      - h-dvh & w-dvw: Mengunci 100% layar.
      - overflow-hidden & touch-none: Menghilangkan scrollbar utama layar HP.
    */
    <div className="h-dvh w-dvw bg-[#780000] flex items-center justify-center p-3 sm:p-5 font-sans relative overflow-hidden select-none touch-none">
      
      {/* TOMBOL KEMBALI */}
      <button 
        onClick={onBack}
        className="absolute top-3 left-4 sm:top-4 sm:left-5 z-30 text-white/80 hover:text-white transition-opacity cursor-pointer p-1"
        title="Kembali ke Daftar Materi"
      >
        <svg className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      </button>

      {/* =========================================================================
          FRAME KERTAS BINDER 
          - h-[85vh]: Mengunci tinggi binder agar pas di layar lanskap HP
         ========================================================================= */}
      <div className="w-full max-w-xl sm:max-w-2xl h-[85vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex border border-slate-200 relative z-10">
        
        {/* LUBANG BINDER KIRI */}
        <div className="w-8 sm:w-12 bg-slate-100 border-r border-slate-200 flex flex-col justify-around items-center py-4 flex-shrink-0">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="w-3.5 h-3.5 sm:w-4 sm:h-4 bg-[#780000] rounded-full shadow-inner" />
          ))}
        </div>

        {/* 
          ========================================================================
          KERTAS ISI (KHUSUS AREA INI BISA DI-SCROLL)
          - overflow-y-auto: Mengaktifkan scrollbar vertikal internal
          - touch-auto: Mengaktifkan usapan/gestur jari di HP untuk scroll
          ========================================================================
        */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto touch-auto text-slate-800">
          
          {/* JUDUL UTAMA */}
          <h1 className="text-sm sm:text-lg font-black text-[#003049] text-center mb-4 tracking-wide border-b-2 border-[#003049]/10 pb-2 sticky top-0 bg-white/95 backdrop-blur-sm z-10">
            {materiAktif.judul}
          </h1>

          {/* RENDERING KONTEN BERDASARKAN TIPE MATERI */}
          <MateriContentRenderer materi={materiAktif} />

        </div>

      </div>

    </div>
  )
}

export default IsiMateri