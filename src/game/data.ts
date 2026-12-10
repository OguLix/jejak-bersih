import { TrashDef } from './types';

export const TRASH_CATALOG: TrashDef[] = [
  // ORGANIK (7)
  {
    id: 'kulit_pisang',
    name: 'Kulit Pisang',
    category: 'organik',
    reason:
      'Kulit pisang berasal dari buah alami yang mudah membusuk dan terurai oleh mikroorganisme tanah menjadi pupuk kompos.',
    funFact: 'Kulit pisang bisa terurai dalam 2–5 minggu dan kaya kalium untuk tanaman!',
  },
  {
    id: 'daun_kering',
    name: 'Daun Kering',
    category: 'organik',
    reason:
      'Daun kering adalah sisa tumbuhan alami sehingga termasuk sampah organik yang cocok diolah menjadi kompos atau mulsa kebun.',
    funFact: 'Membakar daun kering menimbulkan asap beracun; mengomposkannya jauh lebih sehat.',
  },
  {
    id: 'sisa_nasi',
    name: 'Sisa Nasi',
    category: 'organik',
    reason:
      'Sisa nasi merupakan sisa makanan berbahan beras alami yang cepat terurai dan bisa dijadikan kompos atau pakan ternak.',
    funFact: 'Ambil makanan secukupnya agar tidak menyisakan sampah makanan di piring.',
  },
  {
    id: 'tulang_ikan',
    name: 'Tulang Ikan',
    category: 'organik',
    reason:
      'Tulang ikan berasal dari sisa lauk hewani yang bersifat organik dan dapat terurai secara biologis di dalam tanah.',
    funFact: 'Sampah organik basah sebaiknya segera dibuang ke tong hijau tertutup agar tidak mengundang lalat.',
  },
  {
    id: 'kulit_telur',
    name: 'Kulit Telur',
    category: 'organik',
    reason:
      'Cangkang atau kulit telur berasal dari bahan alami kaya kalsium sehingga masuk kategori organik dan menyuburkan tanaman.',
    funFact: 'Remukan kulit telur membantu menyuburkan tanah pot di halaman sekolah.',
  },
  {
    id: 'sayur_layu',
    name: 'Sayur Layu',
    category: 'organik',
    reason:
      'Potongan sayur layu adalah limbah tumbuhan yang mudah diuraikan bakteri pengurai menjadi kompos alami.',
    funFact: 'Sayur dan buah yang membusuk di lubang biopori membantu penyerapan air hujan.',
  },
  {
    id: 'ampas_teh',
    name: 'Ampas Teh',
    category: 'organik',
    reason:
      'Ampas daun teh berasal dari tanaman teh alami yang cepat terurai dan bermanfaat sebagai penyubur tanaman hias.',
    funFact: 'Pastikan jika memakai teh celup, tali sintetis atau staples logamnya dipisahkan dulu.',
  },

  // ANORGANIK (7)
  {
    id: 'botol_plastik',
    name: 'Botol Plastik',
    category: 'anorganik',
    reason:
      'Botol plastik terbuat dari polimer sintetis (PET) yang membutuhkan ratusan tahun untuk terurai, namun sangat bernilai jika didaur ulang.',
    funFact: 'Remas botol plastik sebelum dimasukkan ke tong kuning agar hemat ruang!',
  },
  {
    id: 'bungkus_snack',
    name: 'Bungkus Snack',
    category: 'anorganik',
    reason:
      'Kemasan snack berlapis plastik dan foil tidak dapat membusuk secara alami sehingga wajib dipisah ke tong kuning (anorganik).',
    funFact: 'Membawa bekal kotak makan sendiri dapat mengurangi puluhan bungkus snack tiap bulan.',
  },
  {
    id: 'kantong_kresek',
    name: 'Kantong Kresek',
    category: 'anorganik',
    reason:
      'Kantong kresek berbahan plastik polietilena sulit terurai di tanah dan dapat menyumbat selokan desa bila dibuang sembarangan.',
    funFact: 'Gunakan tas belanja kain lipat agar mengurangi sampah kantong kresek sekali pakai.',
  },
  {
    id: 'kaleng',
    name: 'Kaleng Minuman',
    category: 'anorganik',
    reason:
      'Kaleng terbuat dari logam aluminium yang tidak bisa membusuk secara organik, tetapi dapat dilebur dan didaur ulang berulang kali.',
    funFact: 'Mendaur ulang 1 kaleng aluminium menghemat energi listrik untuk menyalakan TV selama 3 jam.',
  },
  {
    id: 'sedotan',
    name: 'Sedotan Plastik',
    category: 'anorganik',
    reason:
      'Sedotan plastik adalah plastik sekali pakai yang tidak terurai alami dan berbahaya bagi biota sungai dan laut.',
    funFact: 'Minum langsung dari gelas atau tumbler jauh lebih ramah lingkungan!',
  },
  {
    id: 'gelas_plastik',
    name: 'Gelas Plastik',
    category: 'anorganik',
    reason:
      'Gelas minuman plastik (PP) adalah bahan buatan pabrik yang sangat lama terurai sehingga harus masuk tong kuning untuk daur ulang.',
    funFact: 'Bawa botol minum isi ulang (tumbler) ke sekolah agar bebas sampah gelas plastik.',
  },
  {
    id: 'styrofoam',
    name: 'Kotak Styrofoam',
    category: 'anorganik',
    reason:
      'Styrofoam (polistirena) adalah sampah anorganik sintetis yang nyaris tidak bisa terurai oleh alam hingga ratusan tahun.',
    funFact: 'Hindari wadah styrofoam untuk makanan panas demi kesehatan tubuh dan lingkungan.',
  },
];

export const HANDWASH_6_STEPS: string[] = [
  'Langkah 1 CTPS: Basahi tangan dengan air mengalir & gosok telapak tangan pakai sabun!',
  'Langkah 2 CTPS: Gosok punggung tangan & sela-sela jari kiri dan kanan secara bergantian!',
  'Langkah 3 CTPS: Gosok kedua telapak tangan dengan jari-jari saling menyilang!',
  'Langkah 4 CTPS: Kunci jari-jari kedua tangan lalu gosok buku-buku jari dengan lembut!',
  'Langkah 5 CTPS: Putar dan gosok kedua ibu jari secara bergantian hingga bersih!',
  'Langkah 6 CTPS: Putar ujung jari di telapak tangan, lalu bilas dengan air mengalir bersih!',
];

export const LINA_TIPS = {
  welcome: [
    'Halo! Aku Lina! Yuk pungut sampah & pilah ke Tong Hijau atau Kuning!',
    'Ingat ya: Tong HIJAU untuk Organik, Tong KUNING untuk Anorganik!',
  ],
  bagHeavy: [
    'Tasmu makin berat! Yuk setor ke tong terdekat biar larimu gesit lagi!',
    'Tas penuh (3/3)! Setor sampah ke tong dulu sebelum memungut lagi ya!',
  ],
  handsDirty: [
    'Ups, kuman menempel! Ayo cari Wastafel Sabun terdekat untuk cuci tangan!',
    'Sudah pungut 3 sampah nih! Cuci tangan pakai sabun di Wastafel yuk!',
  ],
  streak: [
    'Hebat! Kombo pilah sampahmu keren banget! Lingkungan desa makin asri!',
    'Mantap! Teruskan aksi pilah sampah, warga dan teman sekolah pasti bangga!',
  ],
  almostClean: [
    'Sedikit lagi seluruh jalanan desa & halaman sekolah bersih total!',
  ],
};

export const PHBS_RESULT_FACTS: { title: string; body: string }[] = [
  {
    title: 'Cuci Tangan Pakai Sabun (CTPS) Cegah Penyakit',
    body: 'Mencuci tangan pakai sabun dan air mengalir minimal 20 detik setelah memegang sampah, sebelum makan, dan setelah dari toilet mampu menurunkan risiko diare hingga lebih dari 40%.',
  },
  {
    title: 'Manfaat Pilah Sampah Sejak dari Sumbernya',
    body: 'Memisahkan sampah organik (Tong Hijau) dan anorganik (Tong Kuning) sejak di rumah atau sekolah memudahkan pengolahan kompos dan menaikkan nilai daur ulang bank sampah desa.',
  },
  {
    title: '6 Langkah Cuci Tangan Standar Kemenkes & WHO',
    body: 'Gosok telapak, punggung tangan, sela jari, buku-buku jari dengan posisi mengunci, kedua ibu jari, dan ujung kuku di telapak tangan menggunakan sabun lalu bilas air mengalir.',
  },
  {
    title: 'Lingkungan Bersih, Belajar Makin Nyaman',
    body: 'Halaman sekolah dan jalan desa yang bebas genangan serta sampah plastik mencegah perkembangbiakan nyamuk demam berdarah (3M Plus: Menguras, Menutup, Mendaur ulang).',
  },
  {
    title: 'Kurangi Sampah dengan Bawa Tumbler & Kotak Bekal',
    body: 'Membiasakan membawa botol minum isi ulang dan tempat makan sendiri ke sekolah adalah bagian dari PHBS sekaligus memangkas ratusan sampah plastik sekali pakai tiap tahun.',
  },
];

export const WORLD_ZONES = [
  { start: 0, end: 820, name: 'Gerbang Desa Asri' },
  { start: 820, end: 1740, name: 'Halaman SD Nusantara' },
  { start: 1740, end: 2580, name: 'Balai Desa & Posyandu' },
  { start: 2580, end: 3400, name: 'Taman Sehat & Kantin' },
];

export function getZoneName(x: number): string {
  for (const z of WORLD_ZONES) {
    if (x >= z.start && x <= z.end) return z.name;
  }
  return WORLD_ZONES[0].name;
}

export function getRankForResult(
  score: number,
  clearedAll: boolean,
  mistakes: number
): { title: string; subtitle: string } {
  if (clearedAll && mistakes <= 1) {
    return {
      title: 'Pahlawan Lingkungan',
      subtitle: 'Seluruh desa & halaman sekolah bersih tuntas dengan pilahan sangat tepat!',
    };
  }
  if (score >= 2200 || clearedAll) {
    return {
      title: 'Duta PHBS Teladan',
      subtitle: 'Aksi pilah sampah dan kebiasaan cuci tangan pakai sabunmu luar biasa!',
    };
  }
  if (score >= 1200) {
    return {
      title: 'Sahabat Bumi',
      subtitle: 'Kerja bagus! Terus latih ketepatan memilah sampah dan jaga kebersihan tangan.',
    };
  }
  return {
    title: 'Pejuang Kebersihan Pemula',
    subtitle: 'Langkah awal yang baik! Yuk coba lagi agar desa makin bersih dan sehat.',
  };
}
