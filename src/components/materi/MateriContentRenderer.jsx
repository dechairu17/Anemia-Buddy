import React, { useState } from 'react'

/** Merender isi materi terstruktur di dalam panel kertas binder. */
function MateriContentRenderer({ materi }) {
  const [zoomedImg, setZoomedImg] = useState(null)

  if (!materi) return null

  if (materi.tipe === 'pengertian') {
    return (
      <div className="text-slate-700 text-[11px] sm:text-xs font-medium leading-relaxed text-justify space-y-2.5">
        <p>{materi.paragrafAwal}</p>
        <div className="bg-amber-50 border-l-4 border-[#780000] p-2.5 rounded-r-xl shadow-xs text-slate-800">
          <span className="font-extrabold text-[#780000]">Batas Kadar Hemoglobin (Hb): </span>
          {materi.batasHb}
        </div>
        <p>{materi.kesimpulan}</p>
      </div>
    )
  }

  if (materi.tipe === 'proses') {
    return (
      <div className="space-y-2.5 text-[11px] sm:text-xs">
        {materi.gambar && (
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-2 shadow-xs">
            <img
              src={materi.gambar}
              alt="Ilustrasi Proses Terjadinya Anemia"
              onClick={() => setZoomedImg(materi.gambar)}
              className="w-full h-auto max-h-48 sm:max-h-60 object-contain rounded-lg cursor-zoom-in mx-auto shadow-2xs"
            />
            <p className="text-[10px] text-amber-800 font-bold text-center mt-1">
              🔍 Ketuk gambar untuk memperbesar
            </p>
          </div>
        )}
        {materi.langkahList.map((langkah) => (
          <div
            key={langkah.nomor}
            className="bg-slate-50 border-l-4 border-[#003049] p-2.5 rounded-r-xl shadow-xs"
          >
            <h2 className="font-extrabold text-[#780000] text-xs mb-1">
              {langkah.nomor}. {langkah.judul}
            </h2>
            <p className="text-slate-600 font-medium leading-relaxed text-justify">
              {langkah.deskripsi}
            </p>
          </div>
        ))}

        {zoomedImg && (
          <div
            onClick={() => setZoomedImg(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex flex-col items-center justify-center p-3 cursor-zoom-out"
          >
            <img
              src={zoomedImg}
              alt="Perbesar Ilustrasi"
              className="max-w-full max-h-[85dvh] object-contain rounded-xl shadow-2xl"
            />
            <span className="mt-2 text-xs text-white/90 font-bold bg-black/60 px-3 py-1 rounded-full">
              Ketuk di mana saja untuk menutup ✕
            </span>
          </div>
        )}
      </div>
    )
  }

  if (materi.tipe === 'poin_list') {
    return (
      <div className="space-y-2.5 text-[11px] sm:text-xs text-slate-700 leading-relaxed">
        {materi.pengantar && (
          <p className="font-medium text-justify">{materi.pengantar}</p>
        )}
        <ol className="space-y-1.5 pl-1">
          {materi.poinList.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 bg-slate-50 border border-slate-200/80 rounded-lg p-2"
            >
              <span className="font-black text-[#780000] flex-shrink-0">
                {idx + 1}.
              </span>
              <span className="font-medium text-justify">{item}</span>
            </li>
          ))}
        </ol>
      </div>
    )
  }

  if (materi.tipe === 'jurus_pencegahan') {
    return (
      <div className="space-y-3 text-[11px] sm:text-xs">
        {materi.subjudul && (
          <div className="font-black text-[#003049] text-xs sm:text-sm">
            {materi.subjudul}
          </div>
        )}
        {materi.jurusList.map((jurus) => (
          <div
            key={jurus.nomor}
            className="bg-slate-50 border-l-4 border-[#003049] p-2.5 rounded-r-xl shadow-sm"
          >
            <h2 className="font-extrabold text-[#780000] text-xs mb-1 leading-snug">
              {jurus.nomor}. {jurus.judulJurus}
            </h2>

            {jurus.deskripsi && (
              <p className="text-slate-600 font-medium mb-1.5 leading-relaxed">
                {jurus.deskripsi}
              </p>
            )}

            {jurus.subHeader && (
              <p className="font-bold text-[#003049] mt-1.5 mb-1">
                {jurus.subHeader}
              </p>
            )}

            {jurus.subBagian && (
              <div className="space-y-2 pl-2 mt-1">
                {jurus.subBagian.map((sub) => (
                  <div
                    key={sub.kode}
                    className="bg-white border border-slate-200 rounded-lg p-2"
                  >
                    <div className="font-extrabold text-[#003049] mb-1">
                      {sub.kode} {sub.judul}
                    </div>
                    <ul className="space-y-1 pl-1">
                      {sub.poin.map((p, idx) => (
                        <li key={idx} className="text-slate-700 leading-relaxed">
                          <span className="font-bold text-slate-900">- {p.label}: </span>
                          <span className="text-slate-600">{p.detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {jurus.poin && (
              <ul className="space-y-1.5 pl-1.5 mt-1">
                {jurus.poin.map((p, idx) => (
                  <li key={idx} className="text-slate-700 leading-relaxed">
                    <span className="font-bold text-[#003049]">- {p.label} : </span>
                    {Array.isArray(p.detail) ? (
                      <ul className="pl-4 mt-0.5 space-y-0.5 text-slate-600">
                        {p.detail.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-slate-600">{p.detail}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {jurus.tips && (
              <div className="mt-1.5 bg-amber-50 border border-amber-200 text-amber-900 p-1.5 rounded-lg text-[10px] sm:text-[11px]">
                <span className="font-bold">💡 Tips : </span>
                {jurus.tips}
              </div>
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="text-slate-700 text-xs sm:text-sm font-medium leading-relaxed text-justify space-y-2">
      <p>{materi.isi}</p>
    </div>
  )
}

export default MateriContentRenderer
