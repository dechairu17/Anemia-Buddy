import imgPengertian from '../../assets/3/3. materi - pengertian.webp'
import imgProses from '../../assets/5/5. kuis - darah & o2.webp'
import imgProsesInfografis from '../../assets/3/3. materi - proses terjadinya anemia.webp'
import imgPenyebab from '../../assets/3/3. materi - penyebab.png'
import imgGejala from '../../assets/3/3. materi - gejala.webp'
import imgDampak from '../../assets/3/3. materi - dampak.webp'
import imgPencegahan from '../../assets/3/3. materi - sumber makanan.webp'

export const DAFTAR_MATERI = [
  { id: 'pengertian', judul: 'Pengertian Anemia Defisiensi Zat Besi', img: imgPengertian },
  { id: 'proses', judul: 'Proses Terjadinya Anemia', img: imgProses },
  { id: 'penyebab', judul: 'Penyebab Anemia Defisiensi Zat Besi', img: imgPenyebab },
  { id: 'gejala', judul: 'Tanda dan Gejala Anemia Defisiensi Zat Besi', img: imgGejala },
  { id: 'dampak', judul: 'Dampak Anemia Defisiensi Zat Besi', img: imgDampak },
  { id: 'pencegahan', judul: 'Cara Pencegahan Anemia Defisiensi Zat Besi', img: imgPencegahan },
]

export const DATA_MATERI = {
  pengertian: {
    judul: 'Pengertian Anemia Defisiensi Zat Besi',
    tipe: 'pengertian',
    paragrafAwal:
      'Di dalam darah kita terdapat protein bernama hemoglobin (Hb) yang bertugas seperti "truk pengangkut" oksigen dari paru-paru ke seluruh organ tubuh. Jika jumlah hemoglobin kurang dari batas normal, tubuh akan kekurangan pasokan oksigen. Kondisi inilah yang disebut Anemia.',
    batasHb:
      'Seseorang dinyatakan menderita anemia defisiensi zat besi apabila kadar Hb dalam darahnya kurang dari 12 g/dL.',
    kesimpulan:
      'Jadi, Anemia defisiensi zat besi adalah kondisi kekurangan zat besi yang menyebabkan berkurangnya produksi hemoglobin sehingga produksi sel darah merah terganggu. Anemia dapat dialami oleh wanita maupun pria.',
  },

  proses: {
    judul: 'Proses Terjadinya Anemia',
    tipe: 'proses',
    gambar: imgProsesInfografis,
    langkahList: [
      {
        nomor: 1,
        judul: 'Asupan protein dan zat besi harian kurang',
        deskripsi:
          'Jika asupan zat besi kurang, tubuh mengambil tabungan zat besi dan kelamaan akan habis.',
      },
      {
        nomor: 2,
        judul: 'Kadar hemoglobin (Hb) dalam darah turun di bawah batas normal',
        deskripsi:
          'Setelah cadangan zat besi habis dan asupan harian tetap kurang, sumsum tulang tidak lagi memiliki cukup bahan baku untuk memproduksi sel darah merah yang sehat.',
      },
      {
        nomor: 3,
        judul: 'Suplai oksigen ke seluruh jaringan tubuh berkurang',
        deskripsi:
          'Hemoglobin di dalam sel darah merah bertugas mengikat oksigen dari paru-paru dan mengedarkannya ke seluruh sel tubuh. Jika kadar hemoglobin kurang, jaringan dan organ tubuh mengalami kekurangan pasokan oksigen.',
      },
      {
        nomor: 4,
        judul: 'Muncul keluhan 5L (lemah, lelah, letih, lesu, lunglai) dan konjungtiva mata pucat.',
        deskripsi:
          'Kekurangan oksigen dan rendahnya produksi energi memicu respons fisik yang terlihat maupun dirasakan langsung oleh tubuh.',
      },
    ],
  },

  penyebab: {
    judul: 'Penyebab Anemia Defisiensi Zat Besi',
    tipe: 'poin_list',
    pengantar:
      'Penyebab utamanya adalah kekurangan zat besi yang mengakibatkan pembentukan sel darah merah dan hemoglobin menjadi terganggu. Selain itu, berikut merupakan beberapa penyebab anemia lainnya :',
    poinList: [
      'Kurang konsumsi makanan sumber protein dan zat besi, terutama yang berasal dari hewani',
      'Kehilangan darah akibat menstruasi atau pendarahan',
      'Jarang mengonsumsi tablet tambah darah (TTD)',
      'Kebiasaan minum teh atau kopi saat makan : Kandungan tanin dalam teh dan kopi dapat menghambat penyerapan zat besi di dalam tubuh',
    ],
  },

  gejala: {
    judul: 'Tanda dan Gejala Anemia Defisiensi Zat Besi',
    tipe: 'poin_list',
    poinList: [
      '5L (lemah, letih, lesu, lelah, dan lalai)',
      'Sering pusing atau berkunang-kunang saat mendadak berdiri',
      'Kuku, bibir, konjungtiva mata, dan wajah tampak pucat',
      'Pica (suka menyemil es batu)',
    ],
  },

  dampak: {
    judul: 'Dampak Anemia Defisiensi Zat Besi',
    tipe: 'poin_list',
    poinList: [
      'Susah berkonsentrasi saat belajar sehingga menurunkan prestasi belajar',
      'Penurunan kemampuan aktivitas fisik hingga menurunkan produktivitas kerja',
      'Penurunan daya tahan tubuh',
      'Remaja putri yang mengalami anemia dan tidak mendapat penanganan, maka akan berisiko menjadi ibu hamil anemia dengan risiko melahirkan bayi secara prematur atau berat badan bayi lahir rendah hingga meningkatkan risiko kematian ibu dan anak.',
    ],
  },

  pencegahan: {
    judul: 'Cara Pencegahan Anemia Defisiensi Zat Besi',
    subjudul: '4 Jurus Bebas Anemia :',
    tipe: 'jurus_pencegahan',
    jurusList: [
      {
        nomor: 1,
        judulJurus:
          'Konsumsi makanan “Superfood Anti Anemia” yang kaya zat besi. Zat besi seringkali terdapat pada makanan sumber protein. Zat besi itu ibarat “bahan bakar” untuk membuat sel darah merah.',
        subHeader: 'Zat besi dibagi menjadi 2 :',
        subBagian: [
          {
            kode: 'a.',
            judul: 'Zat Besi Heme',
            poin: [
              { label: 'Sumber', detail: 'Berasal dari produk hewani seperti daging merah, hati, unggas, ikan, dan seafood.' },
              { label: 'Tingkat penyerapan', detail: 'Sangat tinggi, berkisar antara 15% hingga 35%.' },
              { label: 'Pengaruh luar', detail: 'Penyerapannya tidak banyak dipengaruhi oleh makanan atau minuman lain (seperti teh atau kopi).' },
              { label: 'Efektivitas', detail: 'Lebih cepat dan efektif untuk meningkatkan kadar zat besi serta mencegah anemia.' },
            ],
          },
          {
            kode: 'b.',
            judul: 'Zat Besi Non-Heme',
            poin: [
              { label: 'Sumber', detail: 'Terutama berasal dari sumber nabati seperti bayam, daun kelor, jamur kuping, kacang-kacangan, tahu, tempe, biji-bijian, serta sereal fortifikasi. (Juga terdapat dalam jumlah kecil pada makanan hewani).' },
              { label: 'Tingkat penyerapan', detail: 'Lebih rendah, berkisar antara 2% hingga 20%.' },
              { label: 'Pengaruh luar', detail: 'Penyerapannya dapat ditingkatkan dengan konsumsi vitamin C, tetapi dapat terhambat oleh zat seperti teh, kopi, atau kalsium.' },
              { label: 'Manfaat', detail: 'Aman dikonsumsi dan membantu mencukupi kebutuhan harian' },
            ],
          },
        ],
      },
      {
        nomor: 2,
        judulJurus:
          'Duetkan makanan dengan vitamin C karena konsumsi vitamin C setelah mengonsumsi zat besi dapat membantu meningkatkan penyerapan zat besi. Sebagai contoh, minum es jeruk setelah makan protein.',
        poin: [
          { label: 'Sumber vitamin C', detail: 'Jeruk, pepaya, mangga, jambu biji.' },
          {
            label: 'Contoh penerapan',
            detail: [
              'a. Makan nasi + soto daging sapi + Minum es jeruk',
              'b. Makan nasi + ayam goreng + sayur bening bayam + makan buah pepaya',
            ],
          },
        ],
      },
      {
        nomor: 3,
        judulJurus: 'Hati-hati dengan “Pencuri Zat Besi”',
        deskripsi:
          'Ada zat yang bisa menghambat penyerapan zat besi, contohnya tanin. Tanin biasanya ada di dalam teh dan kopi.',
        tips: 'Hindari minum teh dan kopi tepat saat/setelah makan makanan utama. Kasih jeda minimal 1–2 jam.',
      },
      {
        nomor: 4,
        judulJurus:
          'Rutin minum tablet tambah darah (TTD) 1x seminggu, diminum menggunakan air putih. Apabila takut mual, konsumsi saat sebelum tidur saja.',
      },
    ],
  },
}
