import React, { useState, useEffect, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { playSound } from '../../utils/audio'
import ScoreRaceLeaderboardModal from './ScoreRaceLeaderboardModal'

// ASET BACKGROUND
import bgImg from '../../assets/16 day 2 D/background.png'

// ASET MONSTER DALAM BUBBLE (FASE 1: PECAHKAN MONSTER)
import monster1Img from '../../assets/16 day 2 D/aset monster dan benteng/monster merah w_ bub.png'
import monster2Img from '../../assets/16 day 2 D/aset monster dan benteng/monster biru w_bub .png'
import monster3Img from '../../assets/16 day 2 D/aset monster dan benteng/monster merah ompong w_bub.png'
import monster4Img from '../../assets/16 day 2 D/aset monster dan benteng/monster kuning w_ bub.png'

// ASET BENTENG PERTAHANAN (FASE 2: BELI BENTENG)
import bentengMerahImg from '../../assets/16 day 2 D/aset monster dan benteng/benteng merah .png'
import bentengKuningImg from '../../assets/16 day 2 D/aset monster dan benteng/benteng kuning.png'
import bentengBiruImg from '../../assets/16 day 2 D/aset monster dan benteng/benteng biru.png'
import bentengUnguImg from '../../assets/16 day 2 D/aset monster dan benteng/benteng ungu.png'

// ASET POPUP INFORMASI & AKHIR
import popup263Img from '../../assets/16 day 2 D/pop up informasi/263.png'
import popup264Img from '../../assets/16 day 2 D/pop up informasi/264.png'
import popup265Img from '../../assets/16 day 2 D/pop up informasi/265.png'
import popup266Img from '../../assets/16 day 2 D/pop up informasi/266.png'
import popupKoinKurangImg from '../../assets/16 day 2 D/pop up informasi/koin tidak cukup.png'
import popupTuntasImg from '../../assets/16 day 2 D/pop up informasi/tuntas.png'

// KONFIGURASI 4 TITIK PEMBULUH DARAH (MONSTER & BENTENG)
const TRACK_SPOTS = [
  {
    id: 1,
    left: '13%',
    top: '34%',
    monsterImg: monster1Img,
    bentengImg: bentengMerahImg,
    bentengKey: 'zat_besi',
    bentengName: 'Benteng Konsumsi Makanan Kaya Zat Besi',
    shortName: '1. Zat Besi',
    infoDesc: 'Konsumsi makanan kaya zat besi',
    spotBadge: 'Kaya Zat Besi',
    bentengColor: 'from-rose-600 to-red-700',
    bentengBorder: 'border-red-400',
    popupImg: popup263Img,
    infoTitle: 'Produksi Sel Darah Merah & Kekebalan Tubuh'
  },
  {
    id: 2,
    left: '37.5%',
    top: '43.5%',
    monsterImg: monster2Img,
    bentengImg: bentengKuningImg,
    bentengKey: 'vitamin_c',
    bentengName: 'Benteng Konsumsi Vitamin C Pendukung Zat Besi',
    shortName: '2. Vitamin C',
    infoDesc: 'Pendukung penyerapan zat besi',
    spotBadge: 'Vit C (Serap Zat Besi)',
    bentengColor: 'from-amber-500 to-yellow-600',
    bentengBorder: 'border-amber-300',
    popupImg: popup264Img,
    infoTitle: 'Konsentrasi & Suplai Oksigen Otak'
  },
  {
    id: 3,
    left: '64%',
    top: '46%',
    monsterImg: monster3Img,
    bentengImg: bentengBiruImg,
    bentengKey: 'ttd',
    bentengName: 'Benteng Konsumsi Tablet Tambah Darah (TTD)',
    shortName: '3. Tablet TTD',
    infoDesc: 'Konsumsi tablet tambah darah',
    spotBadge: 'Tablet Tambah Darah',
    bentengColor: 'from-cyan-600 to-blue-700',
    bentengBorder: 'border-cyan-300',
    popupImg: popup265Img,
    infoTitle: 'Baterai Tubuh & Pencegahan 5L'
  },
  {
    id: 4,
    left: '88%',
    top: '48%',
    monsterImg: monster4Img,
    bentengImg: bentengUnguImg,
    bentengKey: 'hindari_tanin',
    bentengName: 'Benteng Menghindari Zat Tanin Setelah Makan',
    shortName: '4. Hindari Tanin',
    infoDesc: 'Menghindari zat tanin',
    spotBadge: 'Hindari Zat Tanin',
    bentengColor: 'from-purple-600 to-indigo-700',
    bentengBorder: 'border-purple-300',
    popupImg: popup266Img,
    infoTitle: 'Pencegahan Stunting Sejak Remaja Putri'
  }
]

export default function Day2LevelD({ misiId = 'misi_h2_d', onBack, onComplete }) {
  // STATE PERMAINAN:
  // fase: 'hunt' (Pecahkan Monster) | 'build' (Beli Benteng)
  const [fase, setFase] = useState('hunt')
  
  // KOIN PEMAIN (Mulai dari 0, setiap terima info +25, tolak -10)
  const [coins, setCoins] = useState(0)

  // STATUS MONSTER YANG SUDAH DIKLIK / DIPERIKSA (array of id: [1, 2, 3, 4])
  const [defeatedMonsters, setDefeatedMonsters] = useState([])

  // MODAL INFORMASI YANG SEDANG AKTIF (null atau objek spot: TRACK_SPOTS[i])
  const [activeInfoModal, setActiveInfoModal] = useState(null)

  // BENTENG YANG TELAH DIBELI (array of bentengKey)
  const [purchasedBenteng, setPurchasedBenteng] = useState([])

  // MODAL AKHIR PERMAINAN: null | 'tuntas' | 'koin_kurang'
  const [endGameModal, setEndGameModal] = useState(null)
  const [showLeaderboard, setShowLeaderboard] = useState(false)

  // DRAG & DROP STATE
  const [draggedSpotId, setDraggedSpotId] = useState(null)
  const [hoveredDropSpotId, setHoveredDropSpotId] = useState(null)
  const [touchDrag, setTouchDrag] = useState(null) // { spot, x, y }

  // TOAST NOTIFIKASI
  const [toastMsg, setToastMsg] = useState('')

  // USER & SCORE STATE
  const [currentUser, setCurrentUser] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const startTimeRef = useRef(Date.now())
  const completionTimerRef = useRef(null)

  // CLEANUP TIMER
  useEffect(() => {
    return () => {
      if (completionTimerRef.current) clearTimeout(completionTimerRef.current)
    }
  }, [])

  // TOAST HANDLER
  const showToast = (msg) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 3000)
  }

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
        console.error('Error load user Day 2 Level D:', err)
        setCurrentUser({ username: uName, gender: 'female' })
      }
    }
    fetchUser()
  }, [])

  // HANDLER KLIK MONSTER
  const handleMonsterClick = (spot) => {
    if (defeatedMonsters.includes(spot.id)) return
    playSound('click')
    setActiveInfoModal(spot)
  }

  // HANDLER TERIMA INFORMASI (+25 COIN)
  const handleAcceptInfo = () => {
    if (!activeInfoModal) return
    playSound('celebration')
    const spotId = activeInfoModal.id

    setCoins((prev) => prev + 25)
    setDefeatedMonsters((prev) => {
      const updated = [...prev, spotId]
      checkAllMonstersDefeated(updated)
      return updated
    })

    showToast('✨ +25 Coin! Kamu membuka wawasan baru pencegahan anemia.')
    setActiveInfoModal(null)
  }

  // HANDLER TOLAK INFORMASI (+10 COIN)
  const handleRejectInfo = () => {
    if (!activeInfoModal) return
    playSound('celebration')
    const spotId = activeInfoModal.id

    setCoins((prev) => prev + 10)
    setDefeatedMonsters((prev) => {
      const updated = [...prev, spotId]
      checkAllMonstersDefeated(updated)
      return updated
    })

    showToast('🪙 +10 Coin! Kamu menolak informasi.')
    setActiveInfoModal(null)
  }

  // DRAG AND DROP HANDLERS (MOUSE / DESKTOP)
  const handleDragStart = (spot, e) => {
    e.dataTransfer.setData('spot_id', spot.id.toString())
    setDraggedSpotId(spot.id)
  }

  const handleDragEnd = () => {
    setDraggedSpotId(null)
    setHoveredDropSpotId(null)
  }

  const handleDropOnSpot = (spot, e) => {
    e.preventDefault()
    setHoveredDropSpotId(null)
    const draggedId = Number(e.dataTransfer.getData('spot_id') || draggedSpotId)
    if (draggedId === spot.id) {
      handleBuyBenteng(spot)
    } else {
      playSound('wrong')
      showToast(`⚠️ Tarik benteng ke Spot ${draggedId}!`)
    }
    setDraggedSpotId(null)
  }

  // TOUCH DRAG AND DROP HANDLERS (TOUCH / MOBILE)
  const handleTouchStart = (spot, e) => {
    if (purchasedBenteng.includes(spot.bentengKey) || coins < 25) return
    const touch = e.touches[0]
    setTouchDrag({
      spot,
      x: touch.clientX,
      y: touch.clientY
    })
  }

  const handleTouchMove = (e) => {
    if (!touchDrag) return
    const touch = e.touches[0]
    setTouchDrag((prev) => (prev ? { ...prev, x: touch.clientX, y: touch.clientY } : null))

    const el = document.elementFromPoint(touch.clientX, touch.clientY)
    const dropTarget = el?.closest('[data-spot-id]')
    if (dropTarget) {
      const targetId = Number(dropTarget.getAttribute('data-spot-id'))
      setHoveredDropSpotId(targetId)
    } else {
      setHoveredDropSpotId(null)
    }
  }

  const handleTouchEnd = (e) => {
    if (!touchDrag) return
    const touch = e.changedTouches[0]
    const el = document.elementFromPoint(touch.clientX, touch.clientY)
    const dropTarget = el?.closest('[data-spot-id]')
    if (dropTarget) {
      const targetId = Number(dropTarget.getAttribute('data-spot-id'))
      if (targetId === touchDrag.spot.id) {
        handleBuyBenteng(touchDrag.spot)
      } else {
        playSound('wrong')
        showToast(`⚠️ Tarik benteng ke Spot ${touchDrag.spot.id}!`)
      }
    }
    setTouchDrag(null)
    setHoveredDropSpotId(null)
  }

  // CEK APAKAH KE-4 MONSTER TELAH DIKLIK & DIJAWAB
  const checkAllMonstersDefeated = (updatedList) => {
    if (updatedList.length >= TRACK_SPOTS.length) {
      setTimeout(() => {
        playSound('celebration')
        setFase('build')
        showToast('🛡️ Semua monster teratasi! Sekarang saatnya pasang benteng pertahanan!')
      }, 700)
    }
  }

  // HANDLER PEMBELIAN BENTENG (BIAYA 25 COIN)
  const handleBuyBenteng = (spot) => {
    if (purchasedBenteng.includes(spot.bentengKey)) return

    if (coins < 25) {
      playSound('wrong')
      showToast('❌ Coin tidak cukup untuk membeli benteng ini (Perlu 25 Coin)!')
      return
    }

    playSound('celebration')
    const newCoins = coins - 25
    const newPurchased = [...purchasedBenteng, spot.bentengKey]
    setCoins(newCoins)
    setPurchasedBenteng(newPurchased)
    showToast(`🏰 Berhasil memasang ${spot.bentengName}!`)

    // Cek apakah seluruh 4 benteng sudah tuntas terpasang
    // Sebelum modal muncul, beri delay 10 detik tanpa countdown visual
    if (newPurchased.length === TRACK_SPOTS.length) {
      if (completionTimerRef.current) clearTimeout(completionTimerRef.current)
      completionTimerRef.current = setTimeout(() => {
        handleGameCompletion(100, 'tuntas')
      }, 10000)
    } else if (newCoins < 25) {
      // Jika koin sisa tidak cukup lagi untuk benteng yang tersisa
      if (completionTimerRef.current) clearTimeout(completionTimerRef.current)
      completionTimerRef.current = setTimeout(() => {
        const finalScore = Math.min(100, Math.round(newPurchased.length * 25))
        handleGameCompletion(finalScore, 'koin_kurang')
      }, 10000)
    }
  }

  // SIMPAN HASIL AKHIR KE SUPABASE & LOCALSTORAGE
  const handleGameCompletion = async (finalScore, modalType) => {
    playSound(modalType === 'tuntas' ? 'celebration' : 'wrong')
    setEndGameModal(modalType)
    setIsSaving(true)

    try {
      const durationSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
      localStorage.setItem('misi_h2_d_completed', 'true')
      localStorage.setItem('misi_h2_d_score', finalScore.toString())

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
          skor: finalScore,
          durasi_detik: durationSeconds
        }
      ])
      console.log('Berhasil menyimpan skor Day 2 Level D:', finalScore)
    } catch (err) {
      console.error('Error simpan skor Day 2 Level D:', err)
    } finally {
      setIsSaving(false)
    }
  }

  // KEMBALI KE HOME SETELAH SELESAI (MENGARAH KE MENU GAME DAY 2)
  const handleExitToHome = () => {
    playSound('click')
    if (completionTimerRef.current) clearTimeout(completionTimerRef.current)
    if (onComplete) {
      const calculatedScore = Math.min(100, Math.round(purchasedBenteng.length * 25))
      onComplete({
        misiId,
        score: calculatedScore
      })
    } else if (onBack) {
      onBack()
    }
  }

  return (
    <div
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative w-screen h-screen overflow-hidden flex flex-col justify-between select-none font-sans bg-[#F9D2D2]"
    >
      
      {/* LATAR BELAKANG JALUR PEMBULUH DARAH (PERSIS BACKGROUND.PNG) */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `url("${bgImg}")`,
          backgroundSize: '100% 100%',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />

      {/* HEADER NAVIGASI & STATISTIK */}
      <header className="relative z-30 w-full h-11 sm:h-12 bg-[#2D0C13]/90 backdrop-blur-md flex items-center justify-between px-3 sm:px-6 border-b border-amber-900/40 shadow-md">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => {
              if (completionTimerRef.current) clearTimeout(completionTimerRef.current)
              playSound('click')
              onBack && onBack()
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs border border-white/20 transition-all shadow-sm cursor-pointer"
          >
            <span>←</span>
            <span>Keluar</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-black text-xs sm:text-sm tracking-wider uppercase">
              HARI 2 - MISI D
            </span>
            <span className="text-slate-400 text-xs hidden md:inline">|</span>
            <span className="text-slate-200 text-xs font-semibold hidden md:inline">
              {fase === 'hunt' ? 'Basmi Monster Anemia' : 'Benteng Pertahanan Anemia'}
            </span>
          </div>
        </div>

        {/* INDIKATOR STATUS KOIN & BENTENG */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 bg-black/50 border border-amber-400/50 px-3 py-1 rounded-full shadow-md">
            <span className="text-base sm:text-lg">🪙</span>
            <span className="text-amber-300 font-black text-xs sm:text-sm tracking-wide">
              {coins} Coin
            </span>
          </div>

          {fase === 'build' && (
            <div className="flex items-center gap-1.5 bg-black/50 border border-emerald-400/50 px-3 py-1 rounded-full shadow-md text-emerald-300 text-xs font-bold">
              <span>🏰</span>
              <span>{purchasedBenteng.length}/4 Terpasang</span>
            </div>
          )}
        </div>
      </header>

      {/* TOAST NOTIFIKASI */}
      {toastMsg && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 bg-[#1A0A0E] text-amber-300 font-extrabold text-xs sm:text-sm px-5 py-2 rounded-full shadow-2xl border border-amber-500/70 animate-bounce max-w-[90%] text-center">
          {toastMsg}
        </div>
      )}

      {/* =====================================================================
          ARENA UTAMA GAMEPLAY (JALUR PEMBULUH DARAH)
          ===================================================================== */}
      <main className="relative z-10 flex-1 w-full h-full flex flex-col items-center justify-between overflow-hidden">
        
        {/* INSTRUKSI TEKS DI ATAS (PERSIS ALUR/1.PNG) */}
        <div className="w-full text-center mt-3 sm:mt-5 px-4 z-20 pointer-events-none">
          {fase === 'hunt' ? (
            <h2 className="text-amber-400 font-black text-xl sm:text-2xl md:text-3xl drop-shadow-[0_3px_6px_rgba(0,0,0,0.9)] tracking-wider">
              Klik Monster!
            </h2>
          ) : (
            <div className="inline-block bg-black/40 backdrop-blur-xs border border-amber-400/25 rounded-full px-3.5 py-0.5 shadow-sm">
              <h2 className="text-amber-300 font-bold text-xs sm:text-sm drop-shadow-sm">
                Beli benteng-benteng pencegahan anemia
              </h2>
            </div>
          )}
        </div>

        {/* CONTAINER POSISI TITIK DI JALUR PEMBULUH DARAH (RASIO TERKUNCI 16:9) */}
        <div className="relative w-full flex-1 max-w-7xl max-h-[75vh] mx-auto">
          {TRACK_SPOTS.map((spot) => {
            const isDefeated = defeatedMonsters.includes(spot.id)
            const isBuilt = purchasedBenteng.includes(spot.bentengKey)

            return (
              <div
                key={spot.id}
                style={{
                  position: 'absolute',
                  left: spot.left,
                  top: spot.top,
                  transform: 'translate(-50%, -50%)'
                }}
                className="z-20 flex flex-col items-center justify-center select-none"
              >
                {/* 1. TAMPILAN MONSTER (FASE HUNT) - TRANSPARAN MURNI PERSIS ALUR */}
                {fase === 'hunt' && (
                  <div className="relative group flex flex-col items-center">
                    {!isDefeated ? (
                      <button
                        onClick={() => handleMonsterClick(spot)}
                        className="relative cursor-pointer transition-transform duration-300 hover:scale-120 active:scale-95 animate-pulse focus:outline-none"
                        title={`Pecahkan monster titik ${spot.id}`}
                      >
                        <img
                          src={spot.monsterImg}
                          alt={`Monster ${spot.id}`}
                          className="w-20 h-20 sm:w-28 sm:h-28 md:w-36 md:h-36 lg:w-44 lg:h-44 object-contain filter drop-shadow-[0_6px_12px_rgba(0,0,0,0.4)]"
                          draggable={false}
                        />
                      </button>
                    ) : (
                      // Monster sudah terpecahkan
                      <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center opacity-40">
                        <span className="text-3xl sm:text-4xl">✨</span>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. TAMPILAN BENTENG (FASE BUILD) - TRANSPARAN MURNI PERSIS ALUR */}
                {fase === 'build' && (
                  <div
                    data-spot-id={spot.id}
                    onDragOver={(e) => {
                      e.preventDefault()
                      e.dataTransfer.dropEffect = 'copy'
                      if (hoveredDropSpotId !== spot.id) setHoveredDropSpotId(spot.id)
                    }}
                    onDragLeave={() => {
                      if (hoveredDropSpotId === spot.id) setHoveredDropSpotId(null)
                    }}
                    onDrop={(e) => handleDropOnSpot(spot, e)}
                    onClick={() => {
                      if (!isBuilt) handleBuyBenteng(spot)
                    }}
                    className={`relative flex flex-col items-center cursor-pointer transition-all duration-200 ${
                      hoveredDropSpotId === spot.id ? 'scale-120' : ''
                    }`}
                  >
                    {isBuilt ? (
                      <div className="relative flex flex-col items-center animate-scale-up">
                        <img
                          src={spot.bentengImg}
                          alt={spot.bentengName}
                          className="w-20 h-20 sm:w-28 sm:h-28 md:w-36 md:h-36 lg:w-44 lg:h-44 object-contain filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]"
                          draggable={false}
                        />
                        <span className="text-[8px] sm:text-[9px] font-black text-amber-300 bg-black/75 px-2 py-0.5 rounded-full shadow mt-1 whitespace-nowrap border border-amber-400/40">
                          🛡️ {spot.spotBadge}
                        </span>
                      </div>
                    ) : (
                      // Titik benteng yang belum dibangun - DROP TARGET
                      <div
                        className={`w-14 h-14 sm:w-18 sm:h-18 md:w-22 md:h-22 rounded-full border-2 border-dashed flex flex-col items-center justify-center transition-all ${
                          hoveredDropSpotId === spot.id
                            ? 'border-amber-300 bg-amber-400/40 ring-4 ring-amber-400 scale-110 text-amber-200 shadow-lg shadow-amber-400/50'
                            : 'border-amber-400/60 bg-black/35 text-amber-300 animate-pulse hover:bg-black/55'
                        }`}
                        title={`Tarik benteng ke Spot ${spot.id} atau ketuk untuk pasang`}
                      >
                        <span className="text-xs sm:text-sm font-black">Spot {spot.id}</span>
                        <span className="text-[7.5px] sm:text-[8.5px] text-amber-200 font-bold opacity-90 leading-tight text-center px-0.5">
                          {spot.spotBadge}
                        </span>
                        <span className="text-[7.5px] sm:text-[8px] text-amber-300 font-bold opacity-80">
                          {hoveredDropSpotId === spot.id ? 'Lepas Sini!' : 'Taruh Sini'}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* SUBTITLE TEKS BAWAH PADA FASE HUNT (PERSIS ALUR/1.PNG) */}
        {fase === 'hunt' && (
          <div className="w-full text-center pb-4 sm:pb-6 px-4 z-20 pointer-events-none">
            <p className="text-xs sm:text-sm md:text-base text-white font-extrabold drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] max-w-2xl mx-auto leading-relaxed">
              Tubuhmu sedang diserang oleh monster anemia. Pecahkan monster untuk menyelamatkan tubuhmu dari anemia
            </p>
          </div>
        )}

        {/* =====================================================================
            PANEL KONTROL BAWAH KOMPAK (HANYA AKTIF PADA FASE BUILD)
            ===================================================================== */}
        {fase === 'build' && (
          <div className="relative z-30 w-full max-w-4xl px-2 sm:px-4 pb-1.5 sm:pb-2.5 animate-fade-in">
            <div className="bg-[#1C0A0E]/95 border border-amber-500/70 rounded-xl sm:rounded-2xl px-2.5 py-1.5 sm:px-3.5 sm:py-2 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between mb-1 pb-1 border-b border-amber-500/30 text-[10px] sm:text-xs">
                <span className="font-extrabold text-amber-300 flex items-center gap-1">
                  <span>🏰</span>
                  <span>Toko Benteng (25 🪙): Tarik atau ketuk benteng ke spot!</span>
                </span>
                <span className="font-bold text-amber-200">
                  Sisa: <strong className="text-amber-400 font-black">{coins}</strong> Coin
                </span>
              </div>

              {/* GRID 4 ITEM SATU BARIS DENGAN INFORMASI TAMBAHAN DARI GAMBAR 3 */}
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                {TRACK_SPOTS.map((spot) => {
                  const isBuilt = purchasedBenteng.includes(spot.bentengKey)
                  const canAfford = coins >= 25

                  return (
                    <div
                      key={spot.bentengKey}
                      draggable={!isBuilt && canAfford}
                      onDragStart={(e) => handleDragStart(spot, e)}
                      onDragEnd={handleDragEnd}
                      onTouchStart={(e) => handleTouchStart(spot, e)}
                      onClick={() => {
                        if (!isBuilt && canAfford) {
                          handleBuyBenteng(spot)
                        }
                      }}
                      className={`relative flex items-center gap-1.5 p-1 sm:p-1.5 rounded-lg border text-left transition-all select-none ${
                        isBuilt
                          ? 'bg-emerald-950/80 border-emerald-500/60 opacity-85 cursor-default'
                          : canAfford
                          ? 'bg-white/10 hover:bg-white/20 active:scale-95 border-amber-400/60 cursor-grab active:cursor-grabbing shadow-sm'
                          : 'bg-black/40 border-white/10 opacity-50 cursor-not-allowed'
                      }`}
                      title={
                        isBuilt
                          ? `${spot.bentengName} (Terpasang)`
                          : `Tarik atau ketuk untuk memasang ${spot.bentengName}`
                      }
                    >
                      <img
                        src={spot.bentengImg}
                        alt=""
                        className="w-7 h-7 sm:w-8 sm:h-8 object-contain flex-shrink-0"
                        draggable={false}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] sm:text-[11px] font-black text-white truncate leading-tight">
                            {spot.shortName}
                          </span>
                          <span className="flex-shrink-0">
                            {isBuilt ? (
                              <span className="text-[8px] sm:text-[9px] text-emerald-300 font-bold">✓ Aktif</span>
                            ) : canAfford ? (
                              <span className="text-[8px] sm:text-[9px] text-amber-300 bg-amber-400/20 px-1 rounded font-black">
                                25 🪙
                              </span>
                            ) : (
                              <span className="text-[8px] text-slate-400">Kurang</span>
                            )}
                          </span>
                        </div>
                        {/* INFORMASI TAMBAHAN DARI GAMBAR 3 (UKURAN KECIL) */}
                        <div className="text-[7.5px] sm:text-[8.5px] text-amber-100/80 font-medium leading-tight truncate mt-0.5">
                          {spot.infoDesc}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

      </main>

      {/* FLOATING GHOST UNTUK TOUCH DRAG (MOBILE / TABLET) */}
      {touchDrag && (
        <div
          style={{
            position: 'fixed',
            left: touchDrag.x,
            top: touchDrag.y,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            zIndex: 9999
          }}
          className="w-14 h-14 rounded-full bg-amber-400/40 border-2 border-amber-300 flex items-center justify-center p-1 drop-shadow-2xl animate-pulse"
        >
          <img
            src={touchDrag.spot.bentengImg}
            alt=""
            className="w-10 h-10 object-contain"
          />
        </div>
      )}

      {/* =====================================================================
          MODAL POPUP INFORMASI (263, 264, 265, 266)
          ===================================================================== */}
      {activeInfoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-fade-in">
          <div className="relative max-w-2xl sm:max-w-3xl md:max-w-4xl w-full flex flex-col items-center">
            {/* GAMBAR MODAL INFORMASI TRANSPARAN ASLI */}
            <img
              src={activeInfoModal.popupImg}
              alt="Informasi Anemia"
              className="w-full h-auto max-h-[86vh] object-contain drop-shadow-2xl"
            />

            {/* TOMBOL OVERLAY INTERAKTIF: TERIMA INFORMASI (+25 COIN) */}
            <button
              onClick={handleAcceptInfo}
              style={{
                left: '17%',
                top: '76%',
                width: '32%',
                height: '11%'
              }}
              className="absolute rounded-xl cursor-pointer hover:bg-white/15 active:scale-95 transition-all focus:outline-none"
              title="Terima Informasi (+25 coin)"
            />

            {/* TOMBOL OVERLAY INTERAKTIF: TOLAK INFORMASI (+10 COIN) */}
            <button
              onClick={handleRejectInfo}
              style={{
                left: '51%',
                top: '76%',
                width: '32%',
                height: '11%'
              }}
              className="absolute rounded-xl cursor-pointer hover:bg-white/15 active:scale-95 transition-all focus:outline-none"
              title="Tolak Informasi (+10 coin)"
            />
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL POPUP HASIL AKHIR & SKOR (KOMBINASI DENGAN POP UP NILAI SEPERTI LAINNYA)
          ===================================================================== */}
      {endGameModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 select-none animate-fade-in font-sans">
          <div className="relative w-full max-w-md bg-[#1C0A0E] border-2 border-amber-400/80 rounded-3xl p-4 sm:p-6 shadow-[0_0_50px_rgba(251,191,36,0.25)] text-center flex flex-col items-center">
            
            {/* BADGE ATAS */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-[10px] sm:text-xs font-black text-amber-300 tracking-wider uppercase mb-2">
              <span>🏰</span>
              <span>HARI 2 - MISI D SELESAI</span>
            </div>

            {/* PREVIEW 4 BENTENG PERTAHANAN */}
            <div className="flex items-center justify-center gap-2 mb-2.5">
              {TRACK_SPOTS.map((s) => {
                const built = purchasedBenteng.includes(s.bentengKey)
                return (
                  <div
                    key={s.id}
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl p-1 flex items-center justify-center border transition-all ${
                      built
                        ? 'bg-amber-500/20 border-amber-400 shadow-md scale-105'
                        : 'bg-white/5 border-white/10 opacity-35'
                    }`}
                    title={`${s.bentengName} (${built ? 'Aktif' : 'Belum'})`}
                  >
                    <img src={s.bentengImg} alt="" className="w-full h-full object-contain" />
                  </div>
                )
              })}
            </div>

            {/* JUDUL HASIL */}
            <h2 className="text-sm sm:text-base md:text-lg font-black text-white leading-tight">
              {endGameModal === 'tuntas'
                ? '🎉 Selamat! Benteng Pertahanan Berhasil Dibangun!'
                : purchasedBenteng.length > 0
                ? '🛡️ Pertahanan Pembuluh Darah Selesai!'
                : '⚠️ Koin Tidak Cukup untuk Memasang Benteng!'}
            </h2>

            {/* DESKRIPSI HASIL EVALUASI */}
            <p className="text-[11px] sm:text-xs text-slate-300 mt-1 mb-3 leading-relaxed max-w-sm">
              {endGameModal === 'tuntas'
                ? 'Luar biasa! Seluruh 4 benteng pencegahan anemia telah aktif menjaga sel darah merah dan melindungimu dari serangan monster anemia!'
                : purchasedBenteng.length > 0
                ? `Koinmu telah terpakai! Kamu berhasil memasang ${purchasedBenteng.length} dari 4 benteng pertahanan di pembuluh darahmu.`
                : 'Koin yang terkumpul belum cukup untuk memasang benteng pertahanan. Terus tingkatkan pemahamanmu tentang pencegahan anemia!'}
            </p>

            {/* KOTAK SKOR & STATUS PENYIMPANAN (PERSIS LEVEL LAINNYA) */}
            <div className="w-full flex items-center justify-around py-2 px-3 rounded-2xl bg-amber-500/15 border border-amber-400/40 mb-3 shadow-inner">
              <div className="text-center">
                <div className="text-[9px] text-amber-200 font-bold uppercase tracking-wider">Skor Misi D</div>
                <div className="text-lg sm:text-2xl font-black text-amber-400">
                  +{Math.min(100, Math.round(purchasedBenteng.length * 25))} <span className="text-[10px] text-slate-400">PTS</span>
                </div>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center">
                <div className="text-[9px] text-slate-300 font-bold uppercase tracking-wider">Status</div>
                <div className="text-xs font-bold text-emerald-400 mt-0.5">
                  {isSaving ? 'Menyimpan...' : 'Tersimpan ✓'}
                </div>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div className="text-center">
                <div className="text-[9px] text-slate-300 font-bold uppercase tracking-wider">Benteng</div>
                <div className="text-base sm:text-lg font-black text-emerald-400">
                  {purchasedBenteng.length}/4
                </div>
              </div>
            </div>

            {/* RINCIAN STATUS 4 BENTENG */}
            <div className="w-full grid grid-cols-2 gap-1.5 p-2 rounded-xl bg-white/5 border border-white/10 mb-3.5 text-left text-[10px] sm:text-[11px]">
              {TRACK_SPOTS.map((spot) => {
                const isBuilt = purchasedBenteng.includes(spot.bentengKey)
                return (
                  <div key={spot.id} className="flex items-center justify-between px-1.5 py-1 rounded bg-black/35 border border-white/5">
                    <span className="truncate text-slate-300 font-semibold text-[10px]">{spot.shortName}</span>
                    <span className={`text-[9px] font-black ml-1 flex-shrink-0 ${isBuilt ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {isBuilt ? 'Aktif ✓' : 'Belum ✕'}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* TOMBOL AKSI */}
            <div className="w-full flex flex-col gap-2">
              <button
                onClick={() => {
                  playSound('click')
                  setShowLeaderboard(true)
                }}
                className="w-full py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs sm:text-sm shadow-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 border border-amber-300"
              >
                <span>🏁 Lihat Balapan Skor Hari 2</span>
                <span className="text-base font-black">➔</span>
              </button>

              <button
                onClick={handleExitToHome}
                className="w-full py-2 sm:py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm shadow-lg transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 border border-emerald-400/40"
              >
                <span>Kembali ke Menu Game Hari 2</span>
                <span>➔</span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL BALAPAN SKOR / LEADERBOARD HARI 2 */}
      <ScoreRaceLeaderboardModal
        isOpen={showLeaderboard}
        currentMissionId="misi_h2_d"
        currentMissionTitle="Misi D Hari 2: Benteng Anemia"
        currentScore={Math.min(100, Math.round(purchasedBenteng.length * 25))}
        defaultTab="total"
        dayNumber={2}
        nextMissionKey={null}
        nextMissionTitle="Menu Game Hari 2"
        onNext={handleExitToHome}
        onBackToMenu={handleExitToHome}
      />

    </div>
  )
}
