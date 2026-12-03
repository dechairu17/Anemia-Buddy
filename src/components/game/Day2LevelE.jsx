import React, { useState, useEffect, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { playSound } from '../../utils/audio'
import ScoreRaceLeaderboardModal from './ScoreRaceLeaderboardModal'

// IMPORT ASET BACKGROUND & SPRITE TRANSPARAN (DESA KABAYAN)
import bgImg from '../../assets/17. day 2e/background.webp'
import avatarPakJokoImg from '../../assets/17. day 2e/ASET/avatar pak joko.webp'
import avatarTinaImg from '../../assets/17. day 2e/ASET/avatar tina.webp'
import avatarBuSekarImg from '../../assets/17. day 2e/ASET/avatar bu sekar.webp'
import imgPakJoko1 from '../../assets/17. day 2e/ASET/pak joko 1.webp'
import imgPakJoko2 from '../../assets/17. day 2e/ASET/pak joko 2.webp'
import imgPakJoko3 from '../../assets/17. day 2e/ASET/pak joko 3.webp'
import imgTina1 from '../../assets/17. day 2e/ASET/tina 1.webp'
import imgTina2 from '../../assets/17. day 2e/ASET/tina 2.webp'
import imgBuSekar1 from '../../assets/17. day 2e/ASET/bu sekar 1.webp'
import imgBuSekar2 from '../../assets/17. day 2e/ASET/bu sekar 2.webp'

// KONFIGURASI 3 TOKOH & SOAL DI DESA KABAYAN
const CHARACTERS_CONFIG = {
  pak_joko: {
    id: 'pak_joko',
    name: 'Pak Joko',
    label: 'PAK JOKO',
    role: 'Petani Desa Kabayan',
    avatarImg: avatarPakJokoImg,
    panelBg: 'bg-[#7BB364]/95',
    problem: 'Tidak percaya bahwa anemia dapat dialami oleh laki-laki',
    maxScore: 44, // 15 + 15 + 14 = 44 pts
    questions: [
      {
        id: 'pj_1',
        sceneImg: imgPakJoko1,
        dialogue: 'Anemia hanya akan dialami oleh perempuan kan?',
        options: {
          left: {
            text: 'Tidak, anemia bisa dialami siapa saja, termasuk laki-laki',
            isCorrect: true
          },
          right: {
            text: 'Iya, anemia hanya dialami oleh perempuan',
            isCorrect: false
          }
        },
        correctOption: 'left',
        pointsFull: 15,
        pointsReduced: 7,
        guidance:
          '⚠️ Kurang Tepat! Anemia bukan hanya dialami oleh perempuan. Laki-laki yang kurang asupan zat besi atau mengalami kelelahan fisik juga bisa menderita anemia. Meluruskan mitos ini adalah sikap bertanggung jawab!'
      },
      {
        id: 'pj_2',
        sceneImg: imgPakJoko2,
        dialogue: 'Memangnya bagaimana dampak anemia jika terjadi pada laki-laki?',
        options: {
          left: {
            text: 'Menstruasi tidak lancar',
            isCorrect: false
          },
          right: {
            text: 'Penurunan kemampuan aktivitas fisik hingga menurunkan produktivitas kerja',
            isCorrect: true
          }
        },
        correctOption: 'right',
        pointsFull: 15,
        pointsReduced: 7,
        guidance:
          '⚠️ Kurang Tepat! Laki-laki tidak mengalami menstruasi. Dampak anemia pada laki-laki adalah tubuh cepat lelah, lemas, penurunan kemampuan fisik, dan menurunkan produktivitas kerja sehari-hari!'
      },
      {
        id: 'pj_3',
        sceneImg: imgPakJoko3,
        dialogue: 'Bagaimana cara saya mengetahui apabila saya mengalami anemia?',
        options: {
          left: {
            text: 'Memeriksa kadar hemoglobin di Puskesmas',
            isCorrect: true
          },
          right: {
            text: 'Memeriksa kadar gula darah di Puskesmas',
            isCorrect: false
          }
        },
        correctOption: 'left',
        pointsFull: 14,
        pointsReduced: 7,
        guidance:
          '⚠️ Kurang Tepat! Pemeriksaan gula darah bertujuan mendeteksi penyakit kencing manis (diabetes). Untuk mengetahui anemia secara pasti, harus memeriksa kadar hemoglobin (Hb) dalam darah di Puskesmas!'
      }
    ]
  },
  tina: {
    id: 'tina',
    name: 'Tina',
    label: 'TINA',
    role: 'Remaja Putri Desa Kabayan',
    avatarImg: avatarTinaImg,
    panelBg: 'bg-[#778F43]/95',
    problem: 'Mengalami anemia, namun tidak rutin mengonsumsi TTD karena mual',
    maxScore: 28, // 14 + 14 = 28 pts
    questions: [
      {
        id: 'tina_1',
        sceneImg: imgTina1,
        dialogue: 'Aku anemia. Kegiatanku sering terganggu. Tapi aku malas minum TTD karena merasa mual.',
        options: {
          left: {
            text: 'Arahkan Tina untuk mau rajin minum TTD',
            isCorrect: true
          },
          right: {
            text: 'Memahami hak Tina',
            isCorrect: false
          }
        },
        correctOption: 'left',
        pointsFull: 14,
        pointsReduced: 7,
        guidance:
          '⚠️ Sikap Kurang Bertanggung Jawab! Membiarkan Tina malas minum TTD berisiko memperburuk kondisi anemianya dan mengganggu konsentrasi belajarnya. Kita bertanggung jawab mengarahkannya agar tetap rajin minum TTD dengan cara yang nyaman!'
      },
      {
        id: 'tina_2',
        sceneImg: imgTina2,
        dialogue: 'Memang bagaimana tips agar tidak mual saat minum TTD?',
        options: {
          left: {
            text: 'Minum TTD sebelum tidur menggunakan air putih',
            isCorrect: true
          },
          right: {
            text: 'Minum TTD menggunakan es teh',
            isCorrect: false
          }
        },
        correctOption: 'left',
        pointsFull: 14,
        pointsReduced: 7,
        guidance:
          '⚠️ Kurang Tepat! Teh mengandung senyawa tanin yang mengikat zat besi sehingga penyerapan TTD terganggu. Tips terbaik agar terhindar dari rasa mual adalah meminum TTD di malam hari sebelum tidur bersama air putih!'
      }
    ]
  },
  bu_sekar: {
    id: 'bu_sekar',
    name: 'Bu Sekar',
    label: 'BU SEKAR',
    role: 'Ibu Hamil Desa Kabayan',
    avatarImg: avatarBuSekarImg,
    panelBg: 'bg-[#FCE366]/95',
    problem: 'Mengalami anemia, namun tidak tahu harus bagaimana',
    maxScore: 28, // 14 + 14 = 28 pts
    questions: [
      {
        id: 'sekar_1',
        sceneImg: imgBuSekar1,
        dialogue: 'Kata dokter, aku mengalami anemia. Tapi aku tidak tau bagaimana cara mengatasinya',
        options: {
          left: {
            text: 'Konsumsi makanan kaya protein dan zat besi',
            isCorrect: true
          },
          right: {
            text: 'Tidak usah dipikirkan, anemia tidak penting',
            isCorrect: false
          }
        },
        correctOption: 'left',
        pointsFull: 14,
        pointsReduced: 7,
        guidance:
          '⚠️ Sikap Mengabaikan! Anemia pada masa kehamilan sangat berbahaya karena berisiko memicu perdarahan saat bersalin hingga risiko stunting pada bayi. Bu Sekar harus diarahkan mengonsumsi makanan kaya protein dan zat besi!'
      },
      {
        id: 'sekar_2',
        sceneImg: imgBuSekar2,
        dialogue: 'Apa contoh makanan mengandung protein dan zat besi?',
        options: {
          left: {
            text: 'Pizza dan tahu kocek',
            isCorrect: false
          },
          right: {
            text: 'Daging sapi dan daun kelor',
            isCorrect: true
          }
        },
        correctOption: 'right',
        pointsFull: 14,
        pointsReduced: 7,
        guidance:
          '⚠️ Kurang Tepat! Pizza dan tahu kocek adalah jajanan cepat saji yang rendah zat besi. Makanan lokal bergizi tinggi kaya protein dan zat besi yang tepat adalah daging sapi dan sayur daun kelor!'
      }
    ]
  }
}

export default function Day2LevelE({ misiId = 'misi_h2_e', onBack, onComplete }) {
  // VIEW MODE: 'hub' (Pilihan Tokoh di Desa Kabayan) | 'pak_joko' | 'tina' | 'bu_sekar'
  const [currentView, setCurrentView] = useState('hub')
  
  // INDEKS PERTANYAAN UNTUK TOKOH YANG SEDANG AKTIF
  const [questionIndex, setQuestionIndex] = useState(0)

  // DAFTAR TOKOH YANG TELAH BERHASIL DISELESAIKAN (['pak_joko', 'tina', 'bu_sekar'])
  const [solvedCharacters, setSolvedCharacters] = useState([])

  // SKOR MASING-MASING TOKOH
  const [characterScores, setCharacterScores] = useState({
    pak_joko: 0,
    tina: 0,
    bu_sekar: 0
  })

  // CATATAN PERTANYAAN YANG PERNAH SALAH DIJAWAB (UNTUK PERATURAN B: POIN LEBIH KECIL)
  const [wrongAnswersMap, setWrongAnswersMap] = useState({})

  // STATE FEEDBACK PENGARAHAN SIKAP (JIKA JAWABAN SALAH)
  const [guidanceModal, setGuidanceModal] = useState(null) // string teks pengarahan

  // STATUS TOMBOL TERPILIH SEMENTARA UNTUK ANIMASI KLIK ('left' | 'right' | null)
  const [selectedSide, setSelectedSide] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)

  // MODAL AKHIR & LEADERBOARD
  const [showEndGameModal, setShowEndGameModal] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // TOAST NOTIFIKASI
  const [toastMsg, setToastMsg] = useState('')

  // USER & SCORE STATE
  const [currentUser, setCurrentUser] = useState(null)
  const startTimeRef = useRef(Date.now())

  // HITUNG TOTAL SKOR SAAT INI (MAX 100 PTS: 44 + 28 + 28)
  const totalScore = Math.min(
    100,
    (characterScores.pak_joko || 0) +
      (characterScores.tina || 0) +
      (characterScores.bu_sekar || 0)
  )

  // TOAST HANDLER
  const showToast = (msg) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 3000)
  }

  // PRELOAD SEMUA GAMBAR ASET AGAR TRANSISI TOKOH & PERTANYAAN INSTAN
  useEffect(() => {
    const imgs = [
      bgImg,
      avatarPakJokoImg,
      avatarTinaImg,
      avatarBuSekarImg,
      imgPakJoko1,
      imgPakJoko2,
      imgPakJoko3,
      imgTina1,
      imgTina2,
      imgBuSekar1,
      imgBuSekar2
    ]
    imgs.forEach((src) => {
      const img = new Image()
      img.src = src
      if (img.decode) img.decode().catch(() => {})
    })
  }, [])

  // LOAD USER PROFILE
  useEffect(() => {
    const uName = localStorage.getItem('anemia_username') || 'ais'
    const fetchUser = async () => {
      try {
        const { data: userData } = await supabase
          .from('game_users')
          .select('username, gender')
          .ilike('username', uName)
          .maybeSingle()

        if (userData) {
          setCurrentUser(userData)
        } else {
          setCurrentUser({ username: uName, gender: 'female' })
        }
      } catch (err) {
        console.error('Error load user Day 2 Level E:', err)
        setCurrentUser({ username: uName, gender: 'female' })
      }
    }
    fetchUser()
  }, [])

  // HANDLER KLIK TOKOH DI DESA KABAYAN (HUB)
  const handleSelectCharacter = (charKey) => {
    if (solvedCharacters.includes(charKey)) {
      playSound('click')
      showToast(`✓ Masalah ${CHARACTERS_CONFIG[charKey]?.name || 'tokoh'} sudah teratasi!`)
      return
    }
    playSound('click')
    setCurrentView(charKey)
    setQuestionIndex(0)
    setGuidanceModal(null)
    setSelectedSide(null)
  }

  // HANDLER KLIK OPSI JAWABAN (KIRI ATAU KANAN)
  const handleAnswerClick = (side) => {
    if (isProcessing) return
    const charData = CHARACTERS_CONFIG[currentView]
    if (!charData) return
    const currentQ = charData.questions[questionIndex]
    if (!currentQ) return

    setSelectedSide(side)
    const isCorrect = side === currentQ.correctOption

    // =========================================================================
    // PERATURAN A & B:
    // Peraturan A: Apabila memilih jawaban benar pada percobaan pertama -> poin penuh
    // Peraturan B: Apabila memilih jawaban salah -> diarahkan memilih yang benar,
    //             dengan poin yang lebih kecil dari peraturan A.
    // =========================================================================
    if (isCorrect) {
      setIsProcessing(true)
      playSound('celebration')

      const hadMistake = wrongAnswersMap[currentQ.id]
      const pointsEarned = hadMistake ? currentQ.pointsReduced : currentQ.pointsFull

      // Tambahkan poin tokoh
      setCharacterScores((prev) => ({
        ...prev,
        [currentView]: (prev[currentView] || 0) + pointsEarned
      }))

      showToast(
        hadMistake
          ? `👍 Sikap Telah Diluruskan! (+${pointsEarned} PTS)`
          : `✨ Sikap Tanggung Jawab yang Tepat! (+${pointsEarned} PTS)`
      )

      // Beri jeda animasi sebelum lanjut ke soal berikutnya atau kembali ke hub
      setTimeout(() => {
        setIsProcessing(false)
        setSelectedSide(null)
        setGuidanceModal(null)

        const isLastQuestion = questionIndex + 1 >= charData.questions.length
        if (isLastQuestion) {
          // Tokoh ini selesai teratasi
          const updatedSolved = solvedCharacters.includes(currentView)
            ? solvedCharacters
            : [...solvedCharacters, currentView]

          setSolvedCharacters(updatedSolved)
          showToast(`🎉 Masalah ${charData.name} Berhasil Teratasi!`)

          // Kembali ke hub
          setCurrentView('hub')
          setQuestionIndex(0)

          // Cek jika seluruh 3 tokoh sudah tuntas
          if (updatedSolved.length >= 3) {
            setTimeout(() => {
              handleGameCompletion()
            }, 800)
          }
        } else {
          // Lanjut ke pertanyaan berikutnya untuk tokoh ini
          setQuestionIndex((prev) => prev + 1)
        }
      }, 900)
    } else {
      // JAWABAN SALAH (PERATURAN B)
      playSound('wrong')
      setWrongAnswersMap((prev) => ({
        ...prev,
        [currentQ.id]: true
      }))

      // Tampilkan popup/card pengarahan sikap
      setGuidanceModal(currentQ.guidance)
    }
  }

  // SIMPAN HASIL AKHIR KE SUPABASE & LOCALSTORAGE
  const handleGameCompletion = async () => {
    playSound('celebration')
    setShowEndGameModal(true)
    setIsSaving(true)

    try {
      const durationSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
      localStorage.setItem('misi_h2_e_completed', 'true')
      localStorage.setItem('misi_h2_e_score', totalScore.toString())

      let targetUser = currentUser?.username || localStorage.getItem('anemia_username') || 'ais'
      const { data: dbUser } = await supabase
        .from('game_users')
        .select('username')
        .ilike('username', targetUser)
        .maybeSingle()

      if (dbUser?.username) {
        targetUser = dbUser.username
      }

      await supabase.from('game_scores').insert([
        {
          username: targetUser,
          kategori_game: misiId,
          skor: totalScore,
          durasi_detik: durationSeconds
        }
      ])
      console.log('Berhasil menyimpan skor Day 2 Level E:', totalScore)
    } catch (err) {
      console.error('Error simpan skor Day 2 Level E:', err)
    } finally {
      setIsSaving(false)
    }
  }

  // KEMBALI KE HOME SETELAH SELESAI (MENGARAH KE MENU GAME DAY 2)
  const handleExitToHome = () => {
    playSound('click')
    if (onComplete) {
      onComplete({
        misiId,
        score: totalScore
      })
    } else if (onBack) {
      onBack()
    }
  }

  // DATA TOKOH YANG SEDANG AKTIF
  const activeChar = currentView !== 'hub' ? CHARACTERS_CONFIG[currentView] : null
  const currentQ = activeChar ? activeChar.questions[questionIndex] : null

  return (
    <div className="relative w-screen h-screen overflow-hidden flex flex-col justify-between select-none font-sans bg-[#8AB86E]">
      
      {/* LATAR BELAKANG DESA KABAYAN FULL SCREEN EDGE-TO-EDGE */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `url("${bgImg}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />

      {/* HEADER NAVIGASI & STATISTIK */}
      <header className="relative z-30 w-full h-11 sm:h-12 bg-[#2D1B11]/90 backdrop-blur-md flex items-center justify-between px-3 sm:px-6 border-b border-amber-900/40 shadow-md flex-shrink-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => {
              playSound('click')
              if (currentView !== 'hub') {
                setCurrentView('hub')
                setGuidanceModal(null)
              } else {
                onBack && onBack()
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs border border-white/20 transition-all shadow-sm cursor-pointer"
          >
            <span>←</span>
            <span>{currentView !== 'hub' ? 'Kembali ke Desa' : 'Keluar'}</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-black text-xs sm:text-sm tracking-wider uppercase">
              HARI 2 - MISI E
            </span>
            <span className="text-slate-400 text-xs hidden md:inline">|</span>
            <span className="text-slate-200 text-xs font-semibold hidden md:inline">
              {currentView === 'hub'
                ? 'Desa Kabayan: Edukasi Sikap'
                : `Masalah ${activeChar?.name}`}
            </span>
          </div>
        </div>

        {/* INDIKATOR POIN & PROGRESS WARGA */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 bg-black/50 border border-amber-400/50 px-3 py-1 rounded-full shadow-md">
            <span className="text-base sm:text-lg">⭐</span>
            <span className="text-amber-300 font-black text-xs sm:text-sm tracking-wide">
              {totalScore} PTS
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-black/50 border border-emerald-400/50 px-3 py-1 rounded-full shadow-md text-emerald-300 text-xs font-bold">
            <span>👥</span>
            <span>{solvedCharacters.length}/3 Warga</span>
          </div>
        </div>
      </header>

      {/* TOAST NOTIFIKASI */}
      {toastMsg && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 bg-[#1A0A0E] text-amber-300 font-extrabold text-xs sm:text-sm px-5 py-2 rounded-full shadow-2xl border border-amber-500/70 animate-bounce max-w-[90%] text-center">
          {toastMsg}
        </div>
      )}

      {/* =====================================================================
          ARENA UTAMA FULL SCREEN DI ATAS BACKGROUND DESA KABAYAN
          ===================================================================== */}
      <main className="relative z-10 flex-1 w-full h-full flex flex-col items-center justify-center overflow-hidden px-3 sm:px-6 py-2 sm:py-3">
        
        {/* ===================================================================
            1. TAMPILAN HUB DESA KABAYAN (SESUAI ALUR/1. BACKSTORY.JPG)
            =================================================================== */}
        {currentView === 'hub' && (
          <div className="w-full max-w-4xl bg-[#7BB363]/90 backdrop-blur-[2px] border-2 border-white/90 rounded-2xl sm:rounded-3xl px-4 sm:px-8 py-3 sm:py-5 shadow-2xl flex flex-col items-center text-center animate-fade-in">
            
            <h1 className="text-white font-black text-sm sm:text-xl md:text-2xl tracking-wide drop-shadow-sm">
              SELAMAT DATANG DI{' '}
              <span className="underline decoration-2 underline-offset-4">
                “DESA KABAYAN”
              </span>
            </h1>

            <p className="text-[#0B2D18] font-bold text-[10px] sm:text-xs md:text-sm mt-1 sm:mt-1.5 max-w-xl leading-snug">
              Hari ini kamu harus menyelesaikan masalah yang dihadapi oleh masyarakat desa ini.
              <br className="hidden sm:inline" /> Pilih salah satu untuk mulai menyelesaikan masalah!
            </p>

            {/* GRID 3 KARTU TOKOH DESA KABAYAN */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-5 w-full max-w-2xl mt-2.5 sm:mt-4">
              {Object.values(CHARACTERS_CONFIG).map((char) => {
                const isSolved = solvedCharacters.includes(char.id)
                const charPts = characterScores[char.id] || 0

                return (
                  <button
                    key={char.id}
                    onClick={() => handleSelectCharacter(char.id)}
                    disabled={isSolved}
                    className={`group relative flex flex-col items-center transition-transform duration-200 focus:outline-none ${
                      isSolved
                        ? 'cursor-default opacity-90'
                        : 'cursor-pointer hover:scale-105 active:scale-95'
                    }`}
                    title={isSolved ? `${char.name} sudah teratasi ✓` : char.problem}
                  >
                    {/* KOTAK POTRET KARAKTER KREM */}
                    <div
                      className={`relative w-full aspect-[4/4.3] max-h-[38vh] bg-[#FFF4B8] border-2 rounded-xl sm:rounded-2xl overflow-hidden flex items-end justify-center pt-1.5 px-1 shadow-lg transition-all ${
                        isSolved
                          ? 'border-emerald-400 ring-4 ring-emerald-400/60'
                          : 'border-white group-hover:border-amber-300 group-hover:ring-4 group-hover:ring-amber-300/50'
                      }`}
                    >
                      <img
                        src={char.avatarImg}
                        alt={char.name}
                        className="h-[94%] w-auto object-contain object-bottom drop-shadow-md transition-transform duration-300 group-hover:scale-105"
                        draggable={false}
                      />

                      {/* BADGE TERATASI */}
                      {isSolved && (
                        <div className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-emerald-600 text-white font-black text-[8px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full shadow-md border border-white flex items-center gap-0.5">
                          <span>✓</span>
                          <span>+{charPts}</span>
                        </div>
                      )}
                    </div>

                    {/* PILL LABEL MAROON NAMA TOKOH */}
                    <div
                      className={`relative z-10 -mt-3 w-[92%] py-1 sm:py-1.5 rounded-full border-2 border-white font-black text-[10px] sm:text-xs md:text-sm text-white tracking-wider shadow-md transition-colors ${
                        isSolved
                          ? 'bg-emerald-700'
                          : 'bg-[#730C0C] group-hover:bg-[#931414]'
                      }`}
                    >
                      {char.label}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* ===================================================================
            2. TAMPILAN DIALOG TOKOH (SESUAI ALUR/2..8 DENGAN ASET TRANSPARAN)
            =================================================================== */}
        {currentView !== 'hub' && currentQ && (
          <div className="relative w-full max-w-5xl h-full flex flex-col justify-end pb-1 sm:pb-2.5 animate-fade-in">
            
            {/* SPRITE KARAKTER + GELEMBUNG DIALOG TRANSPARAN */}
            <div className="absolute inset-y-0 left-0 sm:left-2 right-0 z-20 pointer-events-none flex items-end justify-start">
              <img
                src={currentQ.sceneImg}
                alt={activeChar.name}
                className="h-[96%] sm:h-[98%] w-auto max-w-full object-contain object-left-bottom drop-shadow-xl"
                draggable={false}
              />
            </div>

            {/* PANEL PILIH JAWABANMU DI BAGIAN BAWAH (PERSIS ALUR) */}
            <div
              className={`relative z-10 w-full ${activeChar.panelBg} border-2 border-white rounded-2xl sm:rounded-3xl py-2 sm:py-3 pr-3 sm:pr-5 pl-[33%] sm:pl-[31%] md:pl-[29%] shadow-2xl flex flex-col items-center`}
            >
              <div className="text-[10px] sm:text-xs md:text-sm font-black text-slate-950 mb-1.5 sm:mb-2 tracking-wide">
                Pilih Jawabanmu!
              </div>

              {/* 2 TOMBOL PILIHAN JAWABAN PUTIH */}
              <div className="w-full grid grid-cols-2 gap-2 sm:gap-3.5 relative z-30">
                {(['left', 'right']).map((side) => {
                  const opt = currentQ.options[side]
                  const isCorrectOpt = side === currentQ.correctOption
                  const isSelected = selectedSide === side

                  return (
                    <button
                      key={side}
                      onClick={() => handleAnswerClick(side)}
                      disabled={isProcessing}
                      className={`w-full min-h-[46px] sm:min-h-[58px] px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-2xl sm:rounded-full font-bold text-[10px] sm:text-xs md:text-sm leading-tight text-center flex items-center justify-center shadow-md transition-all duration-200 cursor-pointer focus:outline-none ${
                        isSelected && isCorrectOpt
                          ? 'bg-emerald-500 text-white ring-4 ring-emerald-200 scale-102'
                          : isSelected && !isCorrectOpt
                          ? 'bg-rose-500 text-white ring-4 ring-rose-200 animate-shake'
                          : guidanceModal && isCorrectOpt
                          ? 'bg-amber-200 text-slate-950 ring-4 ring-amber-400 animate-pulse'
                          : 'bg-white hover:bg-amber-50 active:scale-97 text-slate-900'
                      }`}
                    >
                      {opt.text}
                    </button>
                  )
                })}
              </div>
            </div>

          </div>
        )}

      </main>

      {/* =====================================================================
          MODAL PENGARAHAN SIKAP (PERATURAN B: SAAT MEMILIH SALAH)
          ===================================================================== */}
      {guidanceModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 select-none animate-fade-in font-sans">
          <div className="relative w-full max-w-lg max-h-[94vh] overflow-y-auto bg-[#1C0B10] border-2 border-amber-500/80 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-2xl text-center flex flex-col items-center">
            
            {/* BADGE PENGARAHAN SIKAP */}
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 sm:py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-[10px] sm:text-xs font-black text-amber-300 tracking-wider uppercase mb-1.5 sm:mb-2">
              <span>💡</span>
              <span>PENGARAHAN SIKAP BERTANGGUNG JAWAB</span>
            </div>

            <h3 className="text-sm sm:text-lg font-black text-white leading-tight mb-1.5 sm:mb-2">
              Mari Luruskan Pemahaman Bersama!
            </h3>

            {/* TEKS EDUKASI */}
            <div className="w-full bg-black/40 border border-white/10 rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 mb-2.5 sm:mb-3 text-slate-200 text-xs sm:text-sm leading-relaxed text-left">
              {guidanceModal}
            </div>

            <p className="text-[10px] sm:text-xs text-amber-200/90 font-medium mb-2.5 sm:mb-3.5 italic">
              "Pilihlah jawaban yang tepat untuk membimbing warga desa dengan sikap peduli dan penuh tanggung jawab."
            </p>

            {/* TOMBOL PAHAM & PILIH JAWABAN BENAR */}
            <button
              onClick={() => {
                playSound('click')
                setGuidanceModal(null)
              }}
              className="w-full py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl active:scale-95 transition-all cursor-pointer border border-amber-300"
            >
              Paham, Saya Akan Pilih Jawaban yang Tepat ➔
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL POPUP HASIL AKHIR & SKOR (RAMPING & MUAT DI LAYAR LANDSCAPE)
          ===================================================================== */}
      {showEndGameModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none animate-fade-in font-sans">
          <div className="relative w-full max-w-xl max-h-[94vh] overflow-y-auto bg-[#1C0A0E] border-2 border-amber-400/80 rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-[0_0_50px_rgba(251,191,36,0.25)] text-center flex flex-col items-center">
            
            {/* BADGE ATAS */}
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-[9px] sm:text-xs font-black text-amber-300 tracking-wider uppercase mb-1.5">
              <span>🌾</span>
              <span>HARI 2 - MISI E SELESAI</span>
            </div>

            {/* JUDUL HASIL */}
            <h2 className="text-sm sm:text-base md:text-lg font-black text-white leading-tight">
              🎉 Selamat! Seluruh Masalah Warga Desa Kabayan Telah Teratasi!
            </h2>

            {/* DESKRIPSI HASIL EVALUASI SIKAP */}
            <p className="text-[10px] sm:text-xs text-slate-300 mt-1 mb-2 leading-snug max-w-md">
              Kamu telah menunjukkan sikap peduli, menghargai, dan bertanggung jawab dalam membimbing warga Desa Kabayan mengenai pencegahan anemia.
            </p>

            {/* KOTAK SKOR & STATUS PENYIMPANAN */}
            <div className="w-full flex items-center justify-around py-1.5 sm:py-2 px-3 rounded-xl sm:rounded-2xl bg-amber-500/15 border border-amber-400/40 mb-2 shadow-inner">
              <div className="text-center">
                <div className="text-[8.5px] sm:text-[9px] text-amber-200 font-bold uppercase tracking-wider">Skor Misi E</div>
                <div className="text-base sm:text-xl font-black text-amber-400 leading-tight">
                  +{totalScore} <span className="text-[9px] sm:text-[10px] text-slate-400">PTS</span>
                </div>
              </div>
              <div className="h-7 w-px bg-white/20" />
              <div className="text-center">
                <div className="text-[8.5px] sm:text-[9px] text-slate-300 font-bold uppercase tracking-wider">Status</div>
                <div className="text-[11px] sm:text-xs font-bold text-emerald-400 mt-0.5">
                  {isSaving ? 'Menyimpan...' : 'Tersimpan ✓'}
                </div>
              </div>
              <div className="h-7 w-px bg-white/20" />
              <div className="text-center">
                <div className="text-[8.5px] sm:text-[9px] text-slate-300 font-bold uppercase tracking-wider">Warga</div>
                <div className="text-sm sm:text-base font-black text-emerald-400 leading-tight">
                  3/3 Teratasi
                </div>
              </div>
            </div>

            {/* RINCIAN PEROLEHAN TIAP TOKOH (3 KOLOM HORIZONTAL AGAR TIDAK KEPOTONG) */}
            <div className="w-full grid grid-cols-3 gap-1.5 p-1.5 sm:p-2 rounded-xl bg-white/5 border border-white/10 mb-2.5 text-center">
              <div className="flex flex-col items-center justify-center px-1.5 py-1 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[9.5px] sm:text-[11px] text-slate-200 font-bold truncate w-full">🌾 Pak Joko</span>
                <span className="text-[8px] sm:text-[9px] text-slate-400 truncate w-full">Mitos Laki-laki</span>
                <span className="text-[10px] sm:text-xs font-black text-emerald-400 mt-0.5">+{characterScores.pak_joko} PTS ✓</span>
              </div>
              <div className="flex flex-col items-center justify-center px-1.5 py-1 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[9.5px] sm:text-[11px] text-slate-200 font-bold truncate w-full">👧 Tina</span>
                <span className="text-[8px] sm:text-[9px] text-slate-400 truncate w-full">Kepatuhan TTD</span>
                <span className="text-[10px] sm:text-xs font-black text-emerald-400 mt-0.5">+{characterScores.tina} PTS ✓</span>
              </div>
              <div className="flex flex-col items-center justify-center px-1.5 py-1 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[9.5px] sm:text-[11px] text-slate-200 font-bold truncate w-full">🤰 Bu Sekar</span>
                <span className="text-[8px] sm:text-[9px] text-slate-400 truncate w-full">Gizi Ibu Hamil</span>
                <span className="text-[10px] sm:text-xs font-black text-emerald-400 mt-0.5">+{characterScores.bu_sekar} PTS ✓</span>
              </div>
            </div>

            {/* TOMBOL AKSI BERDAMPINGAN (SEJAJAR DI LANDSCAPE) */}
            <div className="w-full grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  playSound('click')
                  setShowLeaderboard(true)
                }}
                className="w-full py-2 rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-[10px] sm:text-xs shadow-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1 border border-amber-300"
              >
                <span>🏁 Balapan Skor Hari 2</span>
              </button>

              <button
                onClick={handleExitToHome}
                className="w-full py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] sm:text-xs shadow-lg transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1 border border-emerald-400/40"
              >
                <span>🎉 Kembali ke Menu ➔</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL BALAPAN SKOR / LEADERBOARD HARI 2 */}
      <ScoreRaceLeaderboardModal
        isOpen={showLeaderboard}
        currentMissionId="misi_h2_e"
        currentMissionTitle="Misi E Hari 2: Desa Kabayan"
        currentScore={totalScore}
        defaultTab="total"
        dayNumber={2}
        nextMissionKey={null}
        nextMissionTitle="Selesai Misi Hari 2"
        onNext={handleExitToHome}
        onBackToMenu={handleExitToHome}
      />

    </div>
  )
}
