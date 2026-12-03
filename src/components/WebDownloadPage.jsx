import logoAnemia from '../assets/00/00. logo anemia buddy.webp'

function WebDownloadPage() {
  return (
    <div className="min-h-dvh w-full bg-[#FDF6E2] flex items-center justify-center p-4 sm:p-8 font-sans select-none overflow-y-auto">
      <div className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-center gap-6 sm:gap-10 md:gap-14 my-auto">
        
        {/* KOLOM LOGO */}
        <div className="w-48 sm:w-64 md:w-1/2 flex justify-center items-center">
          <img
            src={logoAnemia}
            alt="Anemia Buddy Logo"
            className="w-full max-h-[200px] sm:max-h-[280px] md:max-h-[340px] object-contain drop-shadow-md pointer-events-none"
          />
        </div>

        {/* KOLOM KARTU DOWNLOAD APK */}
        <div className="w-full max-w-[420px] md:w-1/2 bg-white rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 shadow-2xl border border-slate-100 flex flex-col items-center text-center">
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#003049]/10 text-[#003049] text-[11px] sm:text-xs font-extrabold tracking-wider uppercase mb-3">
            <span>📱</span>
            <span>Aplikasi Android Resmi</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-[#003049] tracking-tight leading-tight">
            Anemia Buddy
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 mt-2 mb-6 leading-relaxed">
            Unduh dan instal aplikasi <strong>Anemia Buddy (.APK)</strong> di HP Android kamu untuk mulai belajar dan bermain misi anti anemia.
          </p>

          {/* TOMBOL DOWNLOAD UTAMA */}
          <a
            href="/anemia-buddy.apk"
            download="Anemia-Buddy.apk"
            className="w-full bg-[#003049] hover:bg-[#780000] text-white font-extrabold py-3.5 px-6 rounded-full shadow-xl transition-all active:scale-95 text-sm sm:text-base flex items-center justify-center gap-2.5 tracking-wide"
          >
            <svg
              className="w-5 h-5 stroke-[2.5]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3"
              />
            </svg>
            <span>Download Aplikasi (.APK)</span>
          </a>

          {/* PANDUAN INSTAL SINGKAT */}
          <div className="w-full mt-6 pt-5 border-t border-slate-100 text-left space-y-2 text-[11px] sm:text-xs text-slate-600">
            <div className="font-extrabold text-[#003049] uppercase tracking-wider text-[10px] sm:text-[11px] mb-1.5">
              Cara Instal di HP Android:
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-[#003049] text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                1
              </span>
              <span>Tekan tombol <strong>Download Aplikasi (.APK)</strong> di atas hingga unduhan selesai.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-[#003049] text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                2
              </span>
              <span>Buka file <strong>Anemia-Buddy.apk</strong> dari notifikasi atau folder Unduhan.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-[#003049] text-white font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                3
              </span>
              <span>Jika diminta izin pemasangan, pilih <strong>Izinkan / Tetap Instal</strong>, lalu buka aplikasinya.</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  )
}

export default WebDownloadPage
