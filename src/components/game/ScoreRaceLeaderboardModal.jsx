import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { playSound } from '../../utils/audio'

export default function ScoreRaceLeaderboardModal({
  isOpen,
  currentMissionId = 'misi_h1_a',
  currentMissionTitle = 'Misi Game',
  currentScore = 100,
  nextMissionKey = null,
  nextMissionTitle = null,
  defaultTab = 'total',
  dayNumber = 1,
  onNext,
  onBackToMenu
}) {
  const [tab, setTab] = useState(defaultTab) // 'total' | 'mission'
  const [loading, setLoading] = useState(true)
  const [leaderboardData, setLeaderboardData] = useState([])
  const [userGenderMap, setUserGenderMap] = useState({})

  const currentUsername = localStorage.getItem('anemia_username') || 'Siswa'

  useEffect(() => {
    if (isOpen) {
      setTab(defaultTab)
    }
  }, [isOpen, defaultTab])

  useEffect(() => {
    if (isOpen) {
      playSound('cring')
      fetchLeaderboard()
    }
  }, [isOpen, tab, currentMissionId, currentScore])

  const fetchLeaderboard = async () => {
    setLoading(true)
    try {
      // Ambil data users dan skor secara paralel agar cepat
      const [{ data: usersData }, { data: scoreData, error }] = await Promise.all([
        supabase.from('game_users').select('username, gender'),
        supabase.from('game_scores').select('username, kategori_game, skor, durasi_detik, created_at')
      ])

      const gMap = {}
      const displayNameMap = {}
      if (usersData) {
        usersData.forEach((u) => {
          if (u.username) {
            const key = u.username.trim().toLowerCase()
            gMap[key] = u.gender
            displayNameMap[key] = u.username.trim()
          }
        })
        setUserGenderMap(gMap)
      }

      if (error) {
        console.error('Error fetching game_scores:', error.message)
      }

      const allScores = scoreData || []
      const meKey = currentUsername.trim().toLowerCase()

      if (tab === 'mission') {
        // PERINGKAT MISI INI: ambil skor tertinggi per user untuk kategori_game saat ini
        const userBestScore = {}
        allScores
          .filter((item) => item.kategori_game === currentMissionId)
          .forEach((item) => {
            const rawName = (item.username || 'Anonim').trim()
            const key = rawName.toLowerCase()
            const displayName = displayNameMap[key] || rawName
            const itemSkor = item.skor || 0

            if (!userBestScore[key] || itemSkor > userBestScore[key].skor) {
              userBestScore[key] = {
                username: displayName,
                skor: itemSkor,
                durasi_detik: item.durasi_detik || 0,
                created_at: item.created_at
              }
            }
          })

        // Pastikan user saat ini selalu terhitung minimal dengan skor yang baru diraih
        if (!userBestScore[meKey] || currentScore > userBestScore[meKey].skor) {
          userBestScore[meKey] = {
            username: displayNameMap[meKey] || currentUsername,
            skor: currentScore,
            durasi_detik: userBestScore[meKey]?.durasi_detik || 30,
            created_at: new Date().toISOString()
          }
        }

        const sorted = Object.values(userBestScore).sort((a, b) => {
          if (b.skor !== a.skor) return b.skor - a.skor
          return (a.durasi_detik || 999) - (b.durasi_detik || 999)
        })

        setLeaderboardData(sorted)
      } else {
        // PERINGKAT TOTAL KESELURUHAN: akumulasi skor terbaik per misi (kategori_game) per user
        const userMissionMap = {}

        allScores.forEach((item) => {
          const rawName = (item.username || 'Anonim').trim()
          const key = rawName.toLowerCase()
          const displayName = displayNameMap[key] || rawName
          const missionKey = item.kategori_game || `misc_${item.id || Math.random()}`
          const itemSkor = item.skor || 0

          if (!userMissionMap[key]) {
            userMissionMap[key] = {
              username: displayName,
              missions: {}
            }
          }

          const existing = userMissionMap[key].missions[missionKey]
          if (!existing || itemSkor > existing.skor) {
            userMissionMap[key].missions[missionKey] = {
              skor: itemSkor,
              durasi_detik: item.durasi_detik || 0
            }
          }
        })

        // Pastikan skor misi yang baru saja diselesaikan user saat ini selalu masuk hitungan total
        if (!userMissionMap[meKey]) {
          userMissionMap[meKey] = {
            username: displayNameMap[meKey] || currentUsername,
            missions: {}
          }
        }
        const myExistingMission = userMissionMap[meKey].missions[currentMissionId]
        if (!myExistingMission || currentScore > myExistingMission.skor) {
          userMissionMap[meKey].missions[currentMissionId] = {
            skor: currentScore,
            durasi_detik: myExistingMission?.durasi_detik || 30
          }
        }

        const totalsList = Object.values(userMissionMap).map((entry) => {
          const missionEntries = Object.values(entry.missions)
          const totalSkor = missionEntries.reduce((acc, m) => acc + (m.skor || 0), 0)
          const totalDurasi = missionEntries.reduce((acc, m) => acc + (m.durasi_detik || 0), 0)
          return {
            username: entry.username,
            skor: totalSkor,
            totalMisi: missionEntries.length,
            durasi_detik: totalDurasi
          }
        })

        const sorted = totalsList.sort((a, b) => {
          if (b.skor !== a.skor) return b.skor - a.skor
          if ((b.totalMisi || 0) !== (a.totalMisi || 0)) return (b.totalMisi || 0) - (a.totalMisi || 0)
          return (a.durasi_detik || 9999) - (b.durasi_detik || 9999)
        })

        setLeaderboardData(sorted)
      }
    } catch (err) {
      console.error('Leaderboard error:', err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  const currentUserIndex = leaderboardData.findIndex(
    (item) => item.username?.toLowerCase() === currentUsername.trim().toLowerCase()
  )
  const currentUserRank = currentUserIndex !== -1 ? currentUserIndex + 1 : '-'
  const myVerifiedScore =
    currentUserIndex !== -1 ? leaderboardData[currentUserIndex]?.skor ?? currentScore : currentScore

  const top1 = leaderboardData[0]
  const top2 = leaderboardData[1]
  const top3 = leaderboardData[2]

  const isNextRealMission = nextMissionKey && nextMissionKey !== 'home'

  return (
    <div className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none overflow-hidden">
      <div className="relative w-full max-w-3xl h-[92dvh] max-h-[540px] bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-[#0A0F1D] text-white rounded-2xl sm:rounded-3xl border-2 sm:border-3 border-amber-400/80 shadow-[0_20px_60px_rgba(0,0,0,0.85)] flex flex-col p-2.5 sm:p-4 overflow-hidden animate-zoomIn">
        
        {/* TOMBOL TUTUP / KELUAR CEPAT */}
        <button
          onClick={() => {
            playSound('click')
            onBackToMenu && onBackToMenu()
          }}
          className="absolute top-2 right-2 sm:top-3 sm:right-3 z-30 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-800/90 hover:bg-rose-600 text-slate-300 hover:text-white font-black text-xs sm:text-sm flex items-center justify-center shadow-lg transition-all active:scale-90 border border-slate-600 cursor-pointer"
          title="Tutup Balapan Skor"
        >
          ✕
        </button>

        {/* AMBIENT GLOW */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-32 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* =====================================================================
            HEADER & TAB SWITCHER (TETAP DI ATAS, TIDAK TERPOTONG)
           ===================================================================== */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 pb-2 pr-8 border-b border-slate-800/80 flex-shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-lg sm:text-xl">🏆</span>
            <div className="text-left">
              <h2 className="text-xs sm:text-base font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 leading-tight">
                PAPAN PERINGKAT KESELURUHAN POIN
              </h2>
              <p className="text-[9px] sm:text-[10px] text-slate-400 font-medium">
                Klasemen akumulasi skor seluruh misi siswa
              </p>
            </div>
          </div>

          {/* TAB SWITCHER */}
          <div className="flex items-center bg-slate-900/90 p-0.5 rounded-full border border-slate-700 shadow-inner self-start sm:self-auto">
            <button
              onClick={() => {
                playSound('click')
                setTab('total')
              }}
              className={`px-2.5 sm:px-3 py-1 rounded-full text-[9.5px] sm:text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${
                tab === 'total'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <span>👑</span>
              <span>Keseluruhan Poin</span>
            </button>

            <button
              onClick={() => {
                playSound('click')
                setTab('mission')
              }}
              className={`px-2.5 sm:px-3 py-1 rounded-full text-[9.5px] sm:text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${
                tab === 'mission'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <span>🎯</span>
              <span className="truncate max-w-[120px]">{currentMissionTitle}</span>
            </button>
          </div>
        </div>

        {/* =====================================================================
            BODY 2 KOLOM RESPONSIF (MUAT UTUH DI LANDSCAPE HP MAUPUN DESKTOP)
           ===================================================================== */}
        <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3 py-2 overflow-hidden">
          
          {/* KOLOM KIRI: PODIUM TOP 3 + BANNER POSISI KAMU */}
          <div className="sm:col-span-5 flex flex-col justify-between gap-2 min-h-0">
            {/* PODIUM TOP 3 */}
            <div className="flex-1 min-h-0 bg-slate-900/50 border border-slate-800/80 rounded-2xl p-2 flex items-end justify-center gap-1.5">
              {/* JUARA 2 */}
              <div className="flex-1 flex flex-col items-center">
                {top2 ? (
                  <div className="flex flex-col items-center w-full">
                    <div className="relative mb-0.5">
                      <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-slate-300 text-slate-900 font-black text-xs flex items-center justify-center border border-white shadow">
                        {userGenderMap[top2.username?.toLowerCase()] === 'female' ? '👧' : '👦'}
                      </div>
                      <span className="absolute -top-1 -right-1 text-[10px]">🥈</span>
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-black truncate max-w-[70px] text-slate-200">
                      {top2.username}
                    </span>
                    <span className="text-[9px] font-extrabold text-amber-300 mb-0.5">
                      {top2.skor} PTS
                    </span>
                    <div className="w-full h-9 sm:h-12 bg-gradient-to-t from-slate-700 to-slate-500 rounded-t-lg flex items-center justify-center border-t border-slate-300">
                      <span className="text-xs sm:text-sm font-black text-slate-100">#2</span>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-9 sm:h-12 bg-slate-800/40 rounded-t-lg flex items-center justify-center border border-dashed border-slate-700">
                    <span className="text-[8.5px] text-slate-500">Belum Ada</span>
                  </div>
                )}
              </div>

              {/* JUARA 1 */}
              <div className="flex-1 flex flex-col items-center">
                {top1 ? (
                  <div className="flex flex-col items-center w-full">
                    <div className="relative mb-0.5">
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-xs sm:text-sm">👑</span>
                      <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-200 text-slate-950 font-black text-sm flex items-center justify-center border-2 border-white shadow-lg ring-2 ring-amber-400">
                        {userGenderMap[top1.username?.toLowerCase()] === 'female' ? '👧' : '👦'}
                      </div>
                      <span className="absolute -bottom-0.5 -right-1 text-[10px]">🥇</span>
                    </div>
                    <span className="text-[9.5px] sm:text-[11px] font-black truncate max-w-[80px] text-yellow-300">
                      {top1.username}
                    </span>
                    <span className="text-[9.5px] sm:text-[10.5px] font-black text-amber-400 mb-0.5">
                      {top1.skor} PTS
                    </span>
                    <div className="w-full h-12 sm:h-16 bg-gradient-to-t from-amber-600 via-yellow-500 to-amber-300 rounded-t-lg flex flex-col items-center justify-center border-t border-yellow-100 shadow">
                      <span className="text-sm sm:text-base font-black text-amber-950 leading-none">#1</span>
                      <span className="text-[6.5px] sm:text-[7.5px] font-extrabold uppercase text-amber-900">CHAMPION</span>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-12 sm:h-16 bg-slate-800/40 rounded-t-lg flex items-center justify-center border border-dashed border-slate-700">
                    <span className="text-[8.5px] text-slate-500">Belum Ada</span>
                  </div>
                )}
              </div>

              {/* JUARA 3 */}
              <div className="flex-1 flex flex-col items-center">
                {top3 ? (
                  <div className="flex flex-col items-center w-full">
                    <div className="relative mb-0.5">
                      <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-amber-800 text-amber-100 font-black text-xs flex items-center justify-center border border-amber-500 shadow">
                        {userGenderMap[top3.username?.toLowerCase()] === 'female' ? '👧' : '👦'}
                      </div>
                      <span className="absolute -top-1 -right-1 text-[10px]">🥉</span>
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-black truncate max-w-[70px] text-slate-200">
                      {top3.username}
                    </span>
                    <span className="text-[9px] font-extrabold text-amber-300 mb-0.5">
                      {top3.skor} PTS
                    </span>
                    <div className="w-full h-7 sm:h-10 bg-gradient-to-t from-amber-900 to-amber-700 rounded-t-lg flex items-center justify-center border-t border-amber-500">
                      <span className="text-xs sm:text-sm font-black text-amber-200">#3</span>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-7 sm:h-10 bg-slate-800/40 rounded-t-lg flex items-center justify-center border border-dashed border-slate-700">
                    <span className="text-[8.5px] text-slate-500">Belum Ada</span>
                  </div>
                )}
              </div>
            </div>

            {/* BANNER POSISI KAMU */}
            <div className="w-full bg-gradient-to-r from-emerald-900/75 via-teal-800/75 to-emerald-900/75 border border-emerald-400/50 rounded-xl p-2 px-2.5 flex items-center justify-between shadow-md flex-shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-full bg-emerald-500 text-white font-black text-xs flex items-center justify-center shadow flex-shrink-0">
                  #{currentUserRank}
                </div>
                <div className="text-left min-w-0">
                  <span className="text-[8.5px] uppercase font-bold text-emerald-300 block leading-tight">
                    Peringkat Kamu
                  </span>
                  <span className="text-[11px] sm:text-xs font-black text-white truncate block">
                    {currentUsername} {currentUserRank === 1 ? '👑' : ''}
                  </span>
                </div>
              </div>
              <div className="text-right flex-shrink-0 ml-2">
                <span className="text-emerald-300 text-[8.5px] font-bold block leading-tight">
                  {tab === 'total' ? 'Total Keseluruhan' : 'Skor Misi Ini'}
                </span>
                <span className="text-amber-300 font-black text-xs sm:text-sm">
                  {myVerifiedScore} PTS
                </span>
              </div>
            </div>
          </div>

          {/* KOLOM KANAN: TABEL DAFTAR PERINGKAT SEMUA SISWA */}
          <div className="sm:col-span-7 flex-1 min-h-0 bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
            <div className="bg-slate-800/90 px-3 py-1.5 text-[9px] sm:text-[10px] font-bold text-slate-400 flex items-center justify-between border-b border-slate-700 flex-shrink-0">
              <span className="w-9">RANK</span>
              <span className="flex-1 text-left px-1">NAMA SISWA</span>
              <span className="w-16 text-center">{tab === 'total' ? 'MISI' : 'WAKTU'}</span>
              <span className="w-16 text-right">POIN</span>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-slate-800/60">
              {loading ? (
                <div className="p-4 text-center text-slate-400 text-xs">
                  Memuat data papan peringkat...
                </div>
              ) : leaderboardData.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-xs">
                  Belum ada data skor siswa.
                </div>
              ) : (
                leaderboardData.map((item, index) => {
                  const isMe = item.username?.toLowerCase() === currentUsername.trim().toLowerCase()
                  const rankNum = index + 1
                  return (
                    <div
                      key={item.username + '_' + index}
                      className={`px-3 py-1.5 text-[11px] sm:text-xs flex items-center justify-between transition-colors ${
                        isMe
                          ? 'bg-amber-500/20 text-amber-200 font-bold border-l-4 border-amber-400'
                          : 'text-slate-200 hover:bg-slate-800/40'
                      }`}
                    >
                      <span className="w-9 font-black flex items-center gap-0.5">
                        {rankNum === 1 ? '🥇' : rankNum === 2 ? '🥈' : rankNum === 3 ? '🥉' : `#${rankNum}`}
                      </span>
                      <span className="flex-1 text-left px-1 truncate font-semibold flex items-center gap-1">
                        <span>{userGenderMap[item.username?.toLowerCase()] === 'female' ? '👧' : '👦'}</span>
                        <span className="truncate">{item.username}</span>
                        {isMe && (
                          <span className="text-[7.5px] bg-amber-400 text-slate-950 font-black px-1.5 py-0.2 rounded-full uppercase flex-shrink-0">
                            Kamu
                          </span>
                        )}
                      </span>
                      <span className="w-16 text-center text-[9.5px] text-slate-400">
                        {tab === 'total'
                          ? `${item.totalMisi || 1} Misi`
                          : item.durasi_detik
                          ? `${item.durasi_detik}s`
                          : '-'}
                      </span>
                      <span className="w-16 text-right font-black text-amber-300">
                        {item.skor} PTS
                      </span>
                    </div>
                  )
                })
              )}
            </div>
          </div>

        </div>

        {/* =====================================================================
            FOOTER TOMBOL NAVIGASI (TERSEMAT RAPI DI BAWAH, TIDAK MENUMPUK)
           ===================================================================== */}
        <div className="pt-2 border-t border-slate-800 flex-shrink-0 flex items-center justify-between gap-2">
          <button
            onClick={() => {
              playSound('click')
              onBackToMenu && onBackToMenu()
            }}
            className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 hover:text-white font-extrabold text-[11px] sm:text-xs transition-all cursor-pointer flex items-center gap-1.5 border border-slate-700"
          >
            <span>🏠</span>
            <span>Menu Misi</span>
          </button>

          <button
            onClick={() => {
              playSound('click')
              onNext && onNext()
            }}
            className="flex-1 py-1.5 sm:py-2 px-3 sm:px-4 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 active:scale-95 text-slate-950 font-black text-[11px] sm:text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-amber-300"
          >
            {isNextRealMission ? (
              <>
                <span>🚀 Lanjut ke Game Selanjutnya: {nextMissionTitle || `Misi ${nextMissionKey}`}</span>
                <span className="text-sm font-black">➔</span>
              </>
            ) : (
              <>
                <span>🎉 Selesai Misi Hari {dayNumber}! Kembali ke Menu</span>
                <span className="text-sm font-black">➔</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  )
}
