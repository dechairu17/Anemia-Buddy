import React, { useState, useEffect, useRef } from 'react'
import { supabase } from '../../lib/supabase'

// IMPORT ASET GAMBAR MISI DETEKTIF GEJALA
import bgTexture from '../../assets/9. day 1 level B/background 9.webp'
import bgPapanUngu from '../../assets/9. day 1 level B/background papann ungu.png'
import bannerMisiCrop from '../../assets/9. day 1 level B/misi_crop.png'
import karakterSiswiCrop from '../../assets/9. day 1 level B/karakter_crop.webp'
import berhasilTercatatCrop from '../../assets/9. day 1 level B/berhasil_tercatat_crop.webp'
import selanjutnyaCrop from '../../assets/9. day 1 level B/selanjutnya_crop.png'
import tombolKlikImg from '../../assets/9. day 1 level B/tombol klik.webp'

// MODAL IMAGES (UNTUK POPUP DITEMUKAN)
import mataModalImg from '../../assets/9. day 1 level B/mata pucat_modal.webp'
import bibirModalImg from '../../assets/9. day 1 level B/bibir pucat_modal.webp'
import kukuModalImg from '../../assets/9. day 1 level B/kuku pucat_modal.webp'
import lelahModalImg from '../../assets/9. day 1 level B/mudah lelah_modal.webp'

// CIRCLE IMAGES (UNTUK TAHAP 2 & TAHAP 3)
import mataCircleImg from '../../assets/9. day 1 level B/mata_circle.webp'
import bibirCircleImg from '../../assets/9. day 1 level B/bibir_circle.webp'
import kukuCircleImg from '../../assets/9. day 1 level B/kuku_circle.webp'
import lelahCircleImg from '../../assets/9. day 1 level B/mudah_lelah_circle.webp'

// AUDIO SYNTHESIZER UNTUK SOUND EFFECT
import { playSound } from '../../utils/audio'

const playAudioFeedback = (type) => playSound(type)

// 4 DATA GEJALA SISWI DENGAN KOORDINAT PERSENTASE RELATIF TERHADAP KARAKTER
const SYMPTOMS_DATA = [
  {
    id: 'mata',
    name: 'Konjungtiva Mata Pucat',
    fullName: 'Konjungtiva Mata Pucat',
    icon: '👁️',
    iconBg: 'bg-blue-100',
    subtitle: '',
    modalImg: mataModalImg,
    circleImg: mataCircleImg,
    pos: { top: '12%', left: '30%' },
    causeId: 'act_teh',
    causeBioFlow: 'Zat Tanin pada Teh ➔ Menghambat Serapan Zat Besi ➔ Kadar Hb Turun ➔ Mata Pucat'
  },
  {
    id: 'kuku',
    name: 'Kuku Pucat',
    fullName: 'Kuku Pucat',
    icon: '💅',
    iconBg: 'bg-purple-100',
    subtitle: '',
    modalImg: kukuModalImg,
    circleImg: kukuCircleImg,
    pos: { top: '67%', left: '78%' },
    causeId: 'act_diet',
    causeBioFlow: 'Diet Rendah Zat Besi ➔ Sintesis Hemoglobin Menurun ➔ Perfusi Jaringan Perifer Turun ➔ Kuku Pucat'
  },
  {
    id: 'bibir',
    name: 'Bibir Pucat',
    fullName: 'Bibir Pucat',
    icon: '👄',
    iconBg: 'bg-rose-100',
    subtitle: '',
    modalImg: bibirModalImg,
    circleImg: bibirCircleImg,
    pos: { top: '24%', left: '34%' },
    causeId: 'act_ttd',
    causeBioFlow: 'Kehilangan Darah Haid Tanpa Suplementasi TTD ➔ Cadangan Besi Drop ➔ Mikrosirkulasi Menurun ➔ Bibir Pucat'
  },
  {
    id: 'lelah',
    name: '5L (Lelah, Lesu, dll)',
    fullName: '5L (lemah, letih, lesu, lelah, & lalai)',
    icon: '🥱',
    iconBg: 'bg-amber-100',
    subtitle: 'Tubuh cepat capek',
    modalImg: lelahModalImg,
    circleImg: lelahCircleImg,
    pos: { top: '40%', left: '72%' },
    causeId: 'act_begadang',
    causeBioFlow: 'Begadang Malam ➔ Regenerasi Sel Darah Merah Terganggu + Kelelahan Seluler ➔ Tubuh Cepat Lelah (5L)'
  }
]

// OPSI LOG AKTIVITAS (SESUAI GAMBAR 3 & GAMBAR 2)
const MATCHING_OPTIONS = [
  {
    id: 'act_teh',
    icon: '☕',
    title: 'Sering minum teh/kopi setelah makan',
    isCause: true,
    bioExplanation: 'Zat Tanin pada Teh ➔ Menghambat Serapan Zat Besi ➔ Kadar Hb Turun ➔ Mata Pucat'
  },
  {
    id: 'act_vitc',
    icon: '🍊',
    title: 'Sering mengonsumsi vitamin C',
    isCause: false,
    bioExplanation: 'Buah kaya Vitamin C justru membantu penyerapan zat besi secara optimal di usus, sehingga mencegah anemia!'
  },
  {
    id: 'act_diet',
    icon: '🥩',
    title: 'Menolak makan protein karena diet',
    isCause: true,
    bioExplanation: 'Diet Rendah Zat Besi & Protein ➔ Sintesis Hemoglobin Menurun ➔ Perfusi Jaringan Perifer Turun ➔ Kuku Pucat'
  },
  {
    id: 'act_gula',
    icon: '🍬',
    title: 'Sering mengonsumsi makanan tinggi gula',
    isCause: false,
    bioExplanation: 'Konsumsi gula berlebih memicu gangguan metabolisme glukosa, namun bukan faktor penyebab langsung defisiensi hemoglobin.'
  },
  {
    id: 'act_natrium',
    icon: '🧂',
    title: 'Sering mengonsumsi natrium',
    isCause: false,
    bioExplanation: 'Asupan natrium tinggi berkaitan dengan regulasi tekanan darah, bukan penghambat sintesis zat besi sel darah merah.'
  },
  {
    id: 'act_begadang',
    icon: '🎮',
    title: 'Sering tidur tengah malam (begadang)',
    isCause: true,
    bioExplanation: 'Begadang Malam ➔ Regenerasi Sel Darah Merah Terganggu + Kelelahan Seluler ➔ Tubuh Cepat Lelah (5L)'
  },
  {
    id: 'act_olahraga',
    icon: '🏃',
    title: 'Jarang melakukan aktivitas berat',
    isCause: false,
    bioExplanation: 'Aktivitas fisik ringan tidak memicu anemia; justru penderita anemia yang merasa cepat lelah saat beraktivitas berat.'
  },
  {
    id: 'act_ttd',
    icon: '💊',
    title: 'Tidak minum Tablet Tambah Darah (TTD) saat haid',
    isCause: true,
    bioExplanation: 'Kehilangan Darah Haid Tanpa Suplementasi TTD ➔ Cadangan Besi Drop ➔ Mikrosirkulasi Menurun ➔ Bibir Pucat'
  }
]

export default function Day1LevelC({ onBack, onComplete, misiId = 'misi_h1_c' }) {
  // STAGES: 'identify' -> 'match_causes' -> 'completed'
  const [stage, setStage] = useState('identify')

  // DATA USER & POIN
  const [totalScore, setTotalScore] = useState(0)
  const [earnedScore, setEarnedScore] = useState(100)
  const [toastMessage, setToastMessage] = useState('')
  const [alreadyCompleted, setAlreadyCompleted] = useState(false)
  const [existingScore, setExistingScore] = useState(0)

  // STATE POPUP & SUBMISI
  const [showScoreModal, setShowScoreModal] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  // TAHAP 1: IDENTIFIKASI GEJALA
  const [discoveredSymptoms, setDiscoveredSymptoms] = useState([])
  const [activePopupSymptom, setActivePopupSymptom] = useState(null)

  // TAHAP 2: MEMILIH 4 LOG AKTIVITAS
  const [selectedActivityIds, setSelectedActivityIds] = useState([])

  const startTimeRef = useRef(Date.now())
  const username = localStorage.getItem('anemia_username') || 'Siswa'

  useEffect(() => {
    loadUserData()
  }, [])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 3000)
  }

  const loadUserData = async () => {
    try {
      const { data: scoreData } = await supabase
        .from('game_scores')
        .select('skor')
        .eq('username', username)

      if (scoreData && scoreData.length > 0) {
        const sum = scoreData.reduce((acc, curr) => acc + (curr.skor || 0), 0)
        setTotalScore(sum)
      }

      const { data: existing } = await supabase
        .from('game_scores')
        .select('skor')
        .eq('username', username)
        .eq('kategori_game', misiId)
        .maybeSingle()

      if (existing) {
        setAlreadyCompleted(true)
        setExistingScore(existing.skor || 0)
      }
    } catch (err) {
      console.error('Error loading user data:', err.message)
    }
  }

  const saveScoreToSupabase = async (finalScore = earnedScore) => {
    try {
      localStorage.setItem('misi_h1_c_completed', 'true')
      localStorage.setItem('misi_h1_c_score', finalScore.toString())
      const durationSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
      await supabase.from('game_scores').insert([
        {
          username: username,
          kategori_game: misiId,
          skor: finalScore,
          durasi_detik: durationSeconds
        }
      ])
      setTotalScore(prev => prev + finalScore)
      setAlreadyCompleted(true)
      setExistingScore(finalScore)
    } catch (err) {
      console.error('Gagal menyimpan skor:', err.message)
    }
  }

  // KLIK TITIK PADA KARAKTER (TAHAP 1)
  const handleSpotClick = (symptom) => {
    if (!discoveredSymptoms.includes(symptom.id)) {
      playAudioFeedback('correct')
      setDiscoveredSymptoms(prev => [...prev, symptom.id])
    } else {
      playAudioFeedback('click')
    }
    setActivePopupSymptom(symptom)
  }

  // LANJUT DARI TAHAP 1 KE TAHAP 2
  const handleGoToMatchCauses = () => {
    if (discoveredSymptoms.length < 4) {
      playAudioFeedback('wrong')
      showToast('Temukan semua 4 gejala pada tubuh siswi terlebih dahulu!')
      return
    }
    playAudioFeedback('cring')
    setStage('match_causes')
  }

  // KLIK OPSI KARTU LOG AKTIVITAS (TAHAP 2)
  const handleToggleActivityOption = (optionId) => {
    if (isSubmitted) return
    playAudioFeedback('click')

    if (selectedActivityIds.includes(optionId)) {
      setSelectedActivityIds(prev => prev.filter(id => id !== optionId))
    } else {
      if (selectedActivityIds.length >= 4) {
        playAudioFeedback('wrong')
        showToast('Kamu hanya dapat memilih maksimal 4 aktivitas penyebab!')
        return
      }
      setSelectedActivityIds(prev => [...prev, optionId])
    }
  }

  // SUBMIT HASIL EVALUASI (TAHAP 2)
  const handleSubmitFinalAnalysis = () => {
    if (selectedActivityIds.length < 4) {
      playAudioFeedback('wrong')
      showToast(`Pilih 4 aktivitas penyebab! (Saat ini: ${selectedActivityIds.length}/4)`)
      return
    }

    let correctCount = 0
    selectedActivityIds.forEach(id => {
      const opt = MATCHING_OPTIONS.find(o => o.id === id)
      if (opt && opt.isCause) correctCount++
    })

    const finalPoints = Math.round((correctCount / 4) * 100)
    setEarnedScore(finalPoints)
    setIsSubmitted(true)

    if (finalPoints >= 75) {
      playAudioFeedback('cring')
    } else {
      playAudioFeedback('wrong')
    }

    saveScoreToSupabase(finalPoints)
    // Tampilkan buku catatan review terlebih dahulu (tidak langsung menutup layar dengan modal)
    setShowScoreModal(false)
  }

  return (
    <div className="relative w-dvw h-dvh overflow-hidden select-none font-sans bg-[#1B122C]">
      
      {/* BACKGROUND PAPAN UNGU */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{ backgroundImage: `url("${bgTexture}")` }}
      />

      {/* FRAME KONTEN FIT SCREEN LANDSCAPE */}
      <div className="relative w-full h-full flex flex-col justify-between overflow-hidden">
        
        {/* HEADER TOP BAR DENGAN TITLE LEVEL C */}
        <div className="relative z-30 flex items-center justify-between w-full px-3 py-1 bg-[#1E1236]/90 backdrop-blur-md border-b-2 border-purple-400/30 shadow-md">
          <button
            onClick={() => {
              playAudioFeedback('click')
              onBack && onBack()
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs border border-white/20 cursor-pointer shadow-sm"
          >
            <svg className="w-4 h-4 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Keluar</span>
          </button>

          <div className="text-center">
            <h1 className="text-white font-black text-xs sm:text-sm md:text-base leading-tight tracking-wide drop-shadow flex items-center gap-1.5 justify-center">
              <span>🕵️‍♀️</span> GAME 3: MISI DETEKTIF TANDA &amp; GEJALA ANEMIA (LEVEL C)
            </h1>
            <p className="text-purple-200 text-[9px] sm:text-[10px] font-semibold">
              Identifikasi 4 Tanda Gejala Klinis &amp; Hubungkan Aktivitas Pemicunya
            </p>
          </div>


        </div>

        {/* TOAST MESSAGE */}
        {toastMessage && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 bg-amber-500 text-slate-950 font-black text-xs px-4 py-2 rounded-full shadow-2xl border-2 border-white animate-bounce">
            {toastMessage}
          </div>
        )}

        {/* =========================================================================
            PROTEKSI 1X PERCOBAAN
           ========================================================================= */}
        {alreadyCompleted && !isSubmitted && stage !== 'completed' && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl border-4 border-amber-400 flex flex-col items-center">
              <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mb-3 text-2xl shadow-inner text-emerald-600 font-bold">
                ✔
              </div>
              <h2 className="text-[#003049] font-black text-lg sm:text-xl mb-1">MISI LEVEL C TELAH SELESAI</h2>
              <p className="text-slate-600 text-xs mb-3">
                Kamu sudah menyelesaikan Misi Detektif Gejala sebelumnya dengan perolehan:
              </p>
              <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl py-2 px-6 mb-4 w-full">
                <span className="text-emerald-800 font-black text-2xl">{existingScore} PTS</span>
              </div>
              <p className="text-slate-500 text-[11px] mb-4">Setiap misi hanya dapat diakses 1 kali percobaan.</p>
              <button
                onClick={onBack}
                className="w-full bg-[#003049] hover:bg-[#002233] text-white font-bold py-2.5 px-4 rounded-full shadow text-xs uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
              >
                Kembali ke Menu Misi
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAHAP 1: IDENTIFIKASI 4 GEJALA ANEMIA
           ========================================================================= */}
        {stage === 'identify' && (
          <div className="relative w-full h-full flex-1">
            
            {/* 1. BANNER MISI ATAS */}
            <div className="absolute top-[2%] left-1/2 -translate-x-1/2 w-[88%] max-w-[1280px] pointer-events-none flex justify-center">
              <img
                src={bannerMisiCrop}
                alt="Misi Detektif: Identifikasilah 4 tanda & gejala anemia!"
                className="w-full h-auto max-h-[15vh] object-contain drop-shadow-md"
              />
            </div>

            {/* 2. PAPAN CLIPBOARD KIRI */}
            <div className="absolute left-[6%] top-[25%] w-[30%] max-w-[340px] h-[65%] flex items-center justify-center">
              <div className="relative w-full h-full flex items-center justify-center">
                <img
                  src={berhasilTercatatCrop}
                  alt="Berhasil Tercatat"
                  className="w-full h-full object-contain drop-shadow-[0_8px_20px_rgba(0,0,0,0.35)]"
                />
                <div className="absolute top-[16%] left-[28%] w-[44%] h-[9.5%] flex items-center justify-center pointer-events-none">
                  <span className="text-white font-black text-xs sm:text-sm md:text-base tracking-wider leading-none drop-shadow-sm">
                    {discoveredSymptoms.length}/4
                  </span>
                </div>
              </div>
            </div>

            {/* 3. KARAKTER SISWI DENGAN 4 TITIK SENTUH */}
            <div className="absolute left-[38%] top-[22%] h-[74%] aspect-[404/1027]">
              <img
                src={karakterSiswiCrop}
                alt="Siswi Mengalami Anemia"
                className="w-full h-full object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.65)] pointer-events-none animate-heartbeat"
              />

              {SYMPTOMS_DATA.map((symptom) => {
                const isFound = discoveredSymptoms.includes(symptom.id)
                return (
                  <button
                    key={symptom.id}
                    onClick={() => handleSpotClick(symptom)}
                    style={{ top: symptom.pos.top, left: symptom.pos.left }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-[24%] aspect-square cursor-pointer transition-transform duration-150 hover:scale-115 active:scale-95 focus:outline-none"
                    title={symptom.name}
                  >
                    <div className="relative w-full h-full">
                      <img
                        src={tombolKlikImg}
                        alt={`Periksa ${symptom.name}`}
                        className={`w-full h-full object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)] ${
                          !isFound ? 'animate-pulse' : ''
                        }`}
                      />
                      {isFound && (
                        <div className="absolute -top-1 -right-1 bg-emerald-500 text-white rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-[10px] sm:text-xs font-black border-2 border-white shadow-md">
                          ✓
                        </div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* 4 & 5. KOLOM KANAN: POPUP PENJELASAN & TOMBOL SELANJUTNYA (TIDAK SALING MENUTUPI) */}
            <div className="absolute right-[3%] top-[20%] bottom-[3%] w-[34%] max-w-[350px] z-30 flex flex-col items-center justify-center gap-2 sm:gap-3 pointer-events-none">
              {activePopupSymptom && (
                <div className="w-full flex items-center justify-center pointer-events-auto animate-in zoom-in-95 duration-150">
                  <div className="relative inline-block max-w-full">
                    <div className="absolute -top-2.5 left-2 z-40 bg-emerald-600 text-white font-black text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full border border-emerald-300 shadow-md animate-stamp whitespace-nowrap">
                      ✓ TERDETEKSI!
                    </div>
                    <img
                      src={activePopupSymptom.modalImg}
                      alt={activePopupSymptom.name}
                      className={`${
                        discoveredSymptoms.length === 4
                          ? 'max-h-[42vh] sm:max-h-[46vh] md:max-h-[48vh]'
                          : 'max-h-[54vh] sm:max-h-[58vh]'
                      } w-auto max-w-full object-contain drop-shadow-[0_14px_35px_rgba(0,0,0,0.55)] cursor-pointer`}
                      onClick={() => setActivePopupSymptom(null)}
                      title="Klik untuk menutup popup"
                    />
                    <button
                      onClick={() => setActivePopupSymptom(null)}
                      className="absolute top-[4%] right-[4%] w-[12%] h-[18%] cursor-pointer hover:bg-black/10 rounded-full"
                      title="Tutup Popup"
                    />
                  </div>
                </div>
              )}

              {discoveredSymptoms.length === 4 && (
                <div className="flex-shrink-0 pointer-events-auto pt-1">
                  <button
                    onClick={handleGoToMatchCauses}
                    className="cursor-pointer transition-transform hover:scale-105 active:scale-95 focus:outline-none animate-bounce"
                  >
                    <img
                      src={selanjutnyaCrop}
                      alt="Selanjutnya"
                      className="h-9 sm:h-11 md:h-12 w-auto object-contain drop-shadow-[0_8px_20px_rgba(0,0,0,0.5)]"
                    />
                  </button>
                </div>
              )}
            </div>

          </div>
        )}

        {/* =========================================================================
            TAHAP 2: BUKU CATATAN DETEKTIF (ANALISIS LOG PENYEBAB ANEMIA)
            - JIKA BELUM SUBMIT: TAMPILAN SESUAI GAMBAR 3 (DESIGN UTAMA)
            - JIKA SUDAH SUBMIT: TAMPILAN SESUAI GAMBAR 2 (REVIU HASIL INVESTIGASI)
           ========================================================================= */}
        {stage === 'match_causes' && (
          <div className="relative w-full flex-1 flex items-center justify-center p-2 sm:p-3 overflow-hidden min-h-0">
            
            {/* CONTAINER PAPAN CLIPBOARD */}
            <div className={`relative w-[98%] max-w-[1100px] h-[94%] max-h-[580px] rounded-3xl border-[5px] sm:border-[6px] shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-3 sm:p-4 flex flex-col justify-between overflow-hidden transition-all duration-300 ${
              isSubmitted 
                ? 'bg-white border-[#3B82F6]' 
                : 'bg-[#FFF5F5] border-[#5E50A1]'
            }`}>
              
              {/* CLIP KAYU ATAS DI TENGAH */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-28 sm:w-36 h-5 sm:h-6 bg-gradient-to-b from-[#F59E0B] via-[#D97706] to-[#B45309] rounded-t-xl border-2 border-[#92400E] shadow-md flex items-center justify-center z-20">
                <div className="w-3.5 h-3.5 rounded-full border-2 border-white/80 bg-white/40 shadow-inner" />
              </div>

              {/* -------------------------------------------------------------------
                  MODE 1: SEBELUM SUBMIT (PERSIS GAMBAR 3 - DESIGN UTAMA)
                 ------------------------------------------------------------------- */}
              {!isSubmitted ? (
                <div className="w-full h-full flex flex-col justify-between pt-1">
                  
                  {/* GRID DUA KOLOM */}
                  <div className="grid grid-cols-12 gap-2 sm:gap-4 flex-1 min-h-0 items-stretch">
                    
                    {/* KOLOM KIRI (HASIL ANALISIS GEJALA - 4 KARTU VERTIKAL) */}
                    <div className="col-span-4 flex flex-col justify-between h-full min-h-0">
                      <div className="text-center mb-1 shrink-0">
                        <h3 className="text-[#2B6CB0] font-black text-[11px] sm:text-xs md:text-sm tracking-wider uppercase leading-tight">
                          HASIL ANALISIS
                        </h3>
                        <h3 className="text-[#2B6CB0] font-black text-[11px] sm:text-xs md:text-sm tracking-wider uppercase leading-tight">
                          GEJALA
                        </h3>
                      </div>

                      <div className="flex flex-col justify-between gap-1 sm:gap-1.5 flex-1 min-h-0">
                        {SYMPTOMS_DATA.map((symptom) => (
                          <div
                            key={symptom.id}
                            className="w-full bg-white border-2 border-[#FFCCD5] rounded-xl sm:rounded-2xl px-2 sm:px-2.5 py-1 flex items-center gap-2 sm:gap-2.5 shadow-xs flex-1 min-h-0 overflow-hidden"
                          >
                            <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full overflow-hidden border border-slate-200 shadow-xs flex items-center justify-center bg-white shrink-0">
                              <img src={symptom.circleImg} className="w-full h-full object-cover" alt={symptom.name} />
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <span className="text-[#2B6CB0] font-black text-[9px] sm:text-[10px] md:text-[11px] leading-tight block truncate">
                                {symptom.fullName || symptom.name}
                              </span>
                              {symptom.subtitle && (
                                <span className="text-slate-400 font-medium text-[7.5px] sm:text-[8px] leading-none block truncate mt-0.5">
                                  {symptom.subtitle}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* KOLOM KANAN (LOG AKTIVITAS - DAFTAR KAPSUL CHECKBOX) */}
                    <div className="col-span-8 flex flex-col justify-between h-full min-h-0 pl-1 sm:pl-2">
                      <div className="text-center mb-1 shrink-0">
                        <h3 className="text-[#2B6CB0] font-black text-xs sm:text-sm md:text-base tracking-wider uppercase leading-tight">
                          LOG AKTIVITAS
                        </h3>
                        <p className="text-[#2B6CB0] font-extrabold text-[8px] sm:text-[9.5px] md:text-[10.5px] uppercase tracking-wide leading-tight mt-0.5 max-w-lg mx-auto">
                          CENTANG AKTIVITAS YANG BERKAITAN MENJADI PENYEBAB ANEMIA SEHINGGA MENIMBULKAN GEJALA DISAMPING
                        </p>
                      </div>

                      {/* DAFTAR PILIHAN KAPSUL DENGAN CHECKBOX DI KIRI (BERSIH DARI MARGIN COLLAPSE) */}
                      <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-1.5 sm:gap-2 pr-1 min-h-0 py-1.5">
                        {MATCHING_OPTIONS.map((option) => {
                          const isChecked = selectedActivityIds.includes(option.id)
                          return (
                            <div
                              key={option.id}
                              onClick={() => handleToggleActivityOption(option.id)}
                              className={`rounded-full border-2 px-3 sm:px-4 py-1.5 sm:py-2 flex items-center gap-2.5 sm:gap-3 transition-all cursor-pointer shadow-xs select-none ${
                                isChecked
                                  ? 'border-[#2B6CB0] bg-blue-50/90 shadow-sm'
                                  : 'border-[#FFCCD5] bg-white hover:border-[#2B6CB0]/60'
                              }`}
                            >
                              {/* CHECKBOX KOTAK DI KIRI PERSIS GAMBAR 3 */}
                              <div
                                className={`w-4 h-4 sm:w-5 sm:h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
                                  isChecked
                                    ? 'border-slate-800 bg-white text-slate-900 font-black'
                                    : 'border-slate-400 bg-white'
                                }`}
                              >
                                {isChecked && (
                                  <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </div>

                              {/* TEKS AKTIVITAS */}
                              <span className="text-slate-800 font-bold text-[10px] sm:text-[11px] md:text-xs leading-snug flex-1 text-center">
                                {option.title}
                              </span>
                            </div>
                          )
                        })}
                      </div>

                      {/* FOOTER SUBMIT ANALISIS */}
                      <div className="pt-2 flex items-center justify-between shrink-0 border-t border-rose-200/60 mt-1">
                        <span className="text-[10px] sm:text-xs font-black text-purple-900 bg-purple-100 px-3 py-1 rounded-full border border-purple-200 shadow-2xs">
                          Terpilih: {selectedActivityIds.length} / 4
                        </span>
                        
                        <button
                          onClick={handleSubmitFinalAnalysis}
                          className="bg-[#4338CA] hover:bg-[#3730A3] active:scale-95 text-white font-extrabold text-[11px] sm:text-xs px-8 sm:px-12 py-2 rounded-full shadow-lg transition-all cursor-pointer uppercase tracking-wider flex items-center justify-center gap-2"
                        >
                          <span>🚀</span>
                          <span>SUBMIT ANALISIS DETEKTIF</span>
                        </button>
                      </div>

                    </div>

                  </div>
                </div>
              ) : (
                /* -------------------------------------------------------------------
                    MODE 2: SETELAH SUBMIT (PERSIS GAMBAR 2 - REVIU HASIL INVESTIGASI)
                   ------------------------------------------------------------------- */
                <div className="w-full h-full flex flex-col justify-between pt-0.5">
                  
                  {/* HEADER REVIU PERSIS GAMBAR 2 */}
                  <div className="flex items-center justify-between border-b pb-1.5 border-slate-200 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base sm:text-lg">📋</span>
                      <h2 className="text-[#1E293B] font-black text-xs sm:text-sm uppercase tracking-wide">
                        BUKU CATATAN DETEKTIF: REVIU HASIL INVESTIGASI
                      </h2>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="bg-[#FEF3C7] text-[#92400E] font-extrabold text-[9.5px] sm:text-[11px] px-3 py-1 rounded-full border border-amber-300 shadow-2xs">
                        Skor: {earnedScore} PTS
                      </div>
                      <div className="bg-[#E0E7FF] text-[#4338CA] font-extrabold text-[9.5px] sm:text-[11px] px-3 py-1 rounded-full border border-indigo-200 shadow-2xs">
                        Progress: {selectedActivityIds.length} / 4 Terpilih
                      </div>
                    </div>
                  </div>

                  {/* GRID DUA KOLOM REVIU PERSIS GAMBAR 2 */}
                  <div className="grid grid-cols-12 gap-2 sm:gap-3 flex-1 min-h-0 my-1 items-stretch">
                    
                    {/* KOLOM KIRI: 4 GEJALA HASIL ANALISIS */}
                    <div className="col-span-5 flex flex-col justify-between gap-1 h-full min-h-0">
                      <span className="text-slate-500 font-bold text-[8.5px] sm:text-[9.5px] uppercase tracking-wider mb-0.5 shrink-0">
                        HASIL ANALISIS GEJALA:
                      </span>

                      {SYMPTOMS_DATA.map((symptom) => (
                        <div
                          key={symptom.id}
                          className="w-full px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-2xl border-2 border-slate-200 bg-white text-left flex items-center gap-2 flex-1 min-h-0 shadow-2xs overflow-hidden"
                        >
                          <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full border border-slate-200 shrink-0 shadow-2xs flex items-center justify-center overflow-hidden bg-white">
                            <img src={symptom.circleImg} className="w-full h-full object-cover" alt={symptom.name} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="text-[#1E3A8A] font-extrabold text-[9.5px] sm:text-[11px] truncate leading-tight">
                              {symptom.name}
                            </div>
                            
                            {symptom.subtitle && (
                              <div className="text-slate-400 font-medium text-[7.5px] sm:text-[8px] leading-none mt-0.5">
                                {symptom.subtitle}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* KOLOM KANAN: EVALUASI LOG AKTIVITAS (SEMUA OPSI) DENGAN KOTAK HIJAU/MERAH/KUNING */}
                    <div className="col-span-7 flex flex-col gap-1 h-full min-h-0 pl-1 sm:pl-2 border-l-2 border-dashed border-slate-200">
                      <span className="text-slate-500 font-bold text-[8.5px] sm:text-[9.5px] uppercase tracking-wider mb-0.5 shrink-0">
                        EVALUASI LOG AKTIVITAS (SEMUA OPSI):
                      </span>

                      <div className="flex-1 overflow-y-auto pr-1 pb-1 flex flex-col gap-1.5 sm:gap-2 custom-scrollbar">
                        {MATCHING_OPTIONS.map((option) => {
                          const isChecked = selectedActivityIds.includes(option.id)
                          const isCause = option.isCause

                          let cardStyle = ''
                          let iconBg = ''
                          let iconSymbol = ''
                          let badgeTag = null
                          let boxStyle = ''
                          let boxTitleStyle = ''
                          let boxTextStyle = ''
                          let boxLabel = ''

                          if (isChecked && isCause) {
                            // 1. BENAR (Dipilih & Memang Penyebab) - PERSIS KOTAK HIJAU GAMBAR 2
                            cardStyle = 'bg-emerald-50/60 border-2 border-emerald-500'
                            iconBg = 'bg-emerald-600 text-white'
                            iconSymbol = '✓'
                            badgeTag = <span className="bg-emerald-600 text-white text-[8px] sm:text-[9px] font-black px-2 py-0.5 rounded-full shrink-0 shadow-xs">✓ BENAR</span>
                            boxStyle = 'bg-emerald-50 border-emerald-200 text-emerald-950'
                            boxTitleStyle = 'text-emerald-800'
                            boxTextStyle = 'text-emerald-900'
                            boxLabel = 'ALUR SEBAB-AKIBAT (HUBUNGAN BIOLOGIS):'
                          } else if (isChecked && !isCause) {
                            // 2. SALAH / PENGECOH (Dipilih tapi Bukan Penyebab)
                            cardStyle = 'bg-rose-50/60 border-2 border-rose-400'
                            iconBg = 'bg-rose-600 text-white'
                            iconSymbol = '✕'
                            badgeTag = <span className="bg-rose-600 text-white text-[8px] sm:text-[9px] font-black px-2 py-0.5 rounded-full shrink-0 shadow-xs">✕ KURANG TEPAT</span>
                            boxStyle = 'bg-rose-50 border-rose-200 text-rose-950'
                            boxTitleStyle = 'text-rose-800'
                            boxTextStyle = 'text-rose-900'
                            boxLabel = 'PENJELASAN EVALUASI:'
                          } else if (!isChecked && isCause) {
                            // 3. TERLEWATKAN (Harusnya Dipilih tapi Terlewat)
                            cardStyle = 'bg-amber-50/60 border-2 border-amber-400'
                            iconBg = 'bg-amber-500 text-white'
                            iconSymbol = '!'
                            badgeTag = <span className="bg-amber-500 text-white text-[8px] sm:text-[9px] font-black px-2 py-0.5 rounded-full shrink-0 shadow-xs">⚠️ TERLEWATKAN</span>
                            boxStyle = 'bg-amber-50 border-amber-200 text-amber-950'
                            boxTitleStyle = 'text-amber-800'
                            boxTextStyle = 'text-amber-900'
                            boxLabel = 'ALUR SEBAB-AKIBAT (PENYEBAB ANEMIA):'
                          } else {
                            // 4. TEPAT DIHINDARI (Bukan Penyebab & Tidak Dipilih)
                            cardStyle = 'bg-slate-50 border border-slate-200'
                            iconBg = 'bg-slate-500 text-white'
                            iconSymbol = '✓'
                            badgeTag = <span className="bg-slate-600 text-white text-[8px] sm:text-[9px] font-black px-2 py-0.5 rounded-full shrink-0">✓ TIDAK BERHUBUNGAN</span>
                            boxStyle = 'bg-white border-slate-200 text-slate-800'
                            boxTitleStyle = 'text-slate-600'
                            boxTextStyle = 'text-slate-700'
                            boxLabel = 'PENJELASAN EVALUASI:'
                          }

                          return (
                            <div
                              key={option.id}
                              className={`p-2 rounded-xl border transition-all shadow-xs flex-none flex flex-col ${cardStyle}`}
                            >
                              <div className="flex items-center justify-between gap-1.5 mb-1">
                                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                  <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded font-black text-[10px] sm:text-xs flex items-center justify-center shrink-0 shadow-xs ${iconBg}`}>
                                    {iconSymbol}
                                  </div>
                                  <span className="text-xs sm:text-sm shrink-0">{option.icon}</span>
                                  <span className="text-[9.5px] sm:text-[10.5px] font-black leading-tight text-slate-900 truncate">
                                    {option.title}
                                  </span>
                                </div>
                                {badgeTag}
                              </div>

                              {/* KARTU KETERANGAN EVALUASI PERSIS GAMBAR 2 */}
                              <div className={`rounded-lg px-2.5 py-1 border ${boxStyle}`}>
                                <div className={`text-[7.5px] sm:text-[8px] font-black uppercase tracking-wider flex items-center gap-1 mb-0.5 ${boxTitleStyle}`}>
                                  <span>💡</span>
                                  <span>{boxLabel}</span>
                                </div>
                                <p className={`text-[8px] sm:text-[9px] font-bold leading-snug ${boxTextStyle}`}>
                                  {option.bioExplanation}
                                </p>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                  </div>

                  {/* FOOTER BUTTONS: BALIK KE MENU DI KIRI, LIHAT SKOR DI TENGAH, GAME SELANJUTNYA DI KANAN */}
                  <div className="flex items-center justify-between gap-2 sm:gap-3 pt-2 border-t border-slate-200 shrink-0">
                    <button
                      onClick={() => {
                        playAudioFeedback('click')
                        onBack && onBack()
                      }}
                      className="bg-[#003049] hover:bg-[#002233] active:scale-95 text-white font-extrabold text-[10px] sm:text-xs px-4 sm:px-6 py-2 rounded-full shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <span>🏠</span>
                      <span>Balik ke Menu</span>
                    </button>

                    <button
                      onClick={() => {
                        playAudioFeedback('click')
                        setShowScoreModal(true)
                      }}
                      className="bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-black text-[10px] sm:text-xs px-4 sm:px-6 py-2 rounded-full shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <span>⭐</span>
                      <span>Lihat Skor Pop-up</span>
                    </button>

                    <button
                      onClick={() => {
                        playAudioFeedback('click')
                        onComplete && onComplete({ score: earnedScore, missionId: misiId, nextMission: 'd' })
                      }}
                      className="bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 active:scale-95 text-white font-extrabold text-[10px] sm:text-xs px-5 sm:px-7 py-2 rounded-full shadow-lg transition-all cursor-pointer uppercase tracking-wider flex items-center justify-center gap-1.5"
                    >
                      <span>Game Selanjutnya</span>
                      <span className="text-sm font-black">➔</span>
                    </button>
                  </div>

                </div>
              )}

            </div>
          </div>
        )}

        {/* =========================================================================
            POPUP HASIL SKOR DETEKTIF
           ========================================================================= */}
        {showScoreModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto overscroll-contain py-3 sm:py-6">
            <div className="relative bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 max-w-sm sm:max-w-md w-full text-center shadow-2xl border-4 border-amber-400 flex flex-col items-center animate-in zoom-in duration-200 max-h-[92dvh] overflow-y-auto custom-scrollbar my-auto">
              {/* TOMBOL TUTUP / KELUAR CEPAT */}
              <button
                onClick={() => {
                  playAudioFeedback('click')
                  onBack && onBack()
                }}
                className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 w-7 h-7 rounded-full bg-slate-100 hover:bg-rose-500 text-slate-500 hover:text-white font-black text-xs flex items-center justify-center shadow transition-all active:scale-90 cursor-pointer border border-slate-300 z-10"
                title="Keluar"
              >
                ✕
              </button>

              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mb-1 text-2xl shadow-inner flex-shrink-0">
                🕵️‍♀️
              </div>
              
              <h2 className="text-[#003049] font-black text-sm sm:text-base mb-1 uppercase tracking-wide">
                HASIL EVALUASI INVESTIGASI (LEVEL C)
              </h2>
              
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-2 px-3 sm:px-4 mb-2 flex items-center justify-between w-full">
                <div className="text-left">
                  <span className="text-slate-600 font-bold text-[10px] sm:text-xs block">
                    Skor Detektif Medis:
                  </span>
                  <span className="text-amber-700 font-black text-[10px] sm:text-xs">
                    {earnedScore >= 100 ? '⭐⭐⭐ Detektif Medis Handal' : earnedScore >= 75 ? '⭐⭐ Detektif Medis Teliti' : '⭐ Detektif Pemula'}
                  </span>
                </div>
                <span className="text-amber-600 font-black text-xl sm:text-2xl">
                  {earnedScore} PTS
                </span>
              </div>

              {/* GELAR DETEKTIF MEDIS */}
              <div className="w-full mb-3 px-3 py-1 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-amber-950 font-black text-[10px] sm:text-[11px] shadow-sm border border-amber-300 flex items-center justify-center gap-1.5 animate-bounce">
                <span>🎖️</span>
                <span>GELAR: {earnedScore >= 100 ? 'DETEKTIF MEDIS CERMAT & TANGGAP' : 'DETEKTIF MEDIS PEMBELAJAR'}</span>
              </div>

              <div className="w-full flex flex-col gap-1.5 flex-shrink-0">
                <button
                  onClick={() => {
                    playAudioFeedback('click')
                    onComplete && onComplete({ score: earnedScore, missionId: misiId, nextMission: 'd' })
                  }}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 active:scale-95 text-white font-black py-2.5 px-4 rounded-full shadow-lg text-xs uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1.5 border border-emerald-400"
                >
                  <span>Lanjut ke Game Selanjutnya: Misi D (Fakta vs Mitos)</span>
                  <span className="text-sm font-black">➔</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      playAudioFeedback('click')
                      onComplete && onComplete({ score: earnedScore, missionId: misiId })
                      onBack && onBack()
                    }}
                    className="w-full bg-[#003049] hover:bg-[#002233] active:scale-95 text-white font-extrabold py-2 px-3 rounded-full text-xs uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1"
                  >
                    <span>🏠 Balik Menu</span>
                  </button>

                  <button
                    onClick={() => {
                      playAudioFeedback('click')
                      setShowScoreModal(false)
                    }}
                    className="w-full bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-extrabold py-2 px-3 rounded-full border border-slate-300 text-xs uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1"
                  >
                    <span>🔍 Reviu Buku</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
