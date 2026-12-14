// Shared HTML parser & verified fallback pool for https://ankarabilim.edu.tr
// Zero external dependencies so it runs natively on Vercel Serverless Node 18/20+ and Vite dev.

export const ABU_BASE_URL = 'https://ankarabilim.edu.tr';

export function decodeHtmlEntities(str = '') {
  return String(str)
    .replace(/&amp;#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&rdquo;/g, '”')
    .replace(/&ldquo;/g, '“')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&hellip;/g, '…')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripLayoutChrome(html = '') {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ');
}

export function normalizeAbuUrl(href = '') {
  const clean = String(href).trim();
  if (!clean) return ABU_BASE_URL;
  // Explicitly reject dangerous URL schemes (javascript:, data:, vbscript:, file:)
  if (/^(?:javascript|data|vbscript|file):/i.test(clean)) {
    return ABU_BASE_URL;
  }
  try {
    const resolved = /^https?:\/\//i.test(clean)
      ? new URL(clean)
      : new URL(clean.replace(/^\.\//, '/'), ABU_BASE_URL);
    if (resolved.protocol !== 'https:' && resolved.protocol !== 'http:') {
      return ABU_BASE_URL;
    }
    return resolved.href;
  } catch {
    return ABU_BASE_URL;
  }
}

const TURKISH_DATE_RE =
  /^(\d{1,2}\s+(?:Ocak|Şubat|Mart|Nisan|Mayıs|Haziran|Temmuz|Ağustos|Eylül|Ekim|Kasım|Aralık)\s+\d{4})\s+(.*)$/i;

export function parseAbuAnnouncements(html = '', limit = 10) {
  const body = stripLayoutChrome(html);
  const seen = new Set();
  const items = [];

  const anchorRe = /<a[^>]+href=["']([^"']*\/duyuru\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchorRe.exec(body)) !== null) {
    const sourceUrl = normalizeAbuUrl(match[1]);
    if (seen.has(sourceUrl)) continue;

    const rawText = decodeHtmlEntities(match[2].replace(/<[^>]+>/g, ' '));
    if (!rawText || rawText.length < 12) continue;

    seen.add(sourceUrl);
    const dateMatch = rawText.match(TURKISH_DATE_RE);
    const date = dateMatch ? dateMatch[1] : 'Güncel';
    const title = (dateMatch ? dateMatch[2] : rawText)
      .replace(/^Duyurular\s+/i, '')
      .replace(/\s+İncele$/i, '')
      .trim();

    if (title.length < 8) continue;

    const isErasmus = /erasmus|uluslararası|dil sınavı/i.test(title);
    const isConference = /çalıştay|panel|konferans|tören|seminer|zirve|fuar/i.test(title);

    items.push({
      id: `abu-duyuru-${items.length + 1}`,
      category: isErasmus
        ? 'Erasmus & Uluslararası'
        : isConference
        ? 'Konferans'
        : 'ABÜ Rektörlük',
      badgeColor: isErasmus
        ? 'bg-[#7D71C4] text-white'
        : isConference
        ? 'bg-[#5B78B4] text-white'
        : 'bg-[#36517D] text-white',
      title,
      department: isErasmus
        ? 'ABÜ Erasmus+ Koordinatörlüğü'
        : 'Ankara Bilim Üniversitesi',
      date,
      time: 'Resmi Duyuru',
      location: 'ankarabilim.edu.tr',
      sourceUrl,
      summary: `Ankara Bilim Üniversitesi resmi duyurular sayfasından canlı senkronize edildi (${date}). Detaylar için resmi kaynağa tıklayabilirsiniz.`,
      isLiveSynced: true,
      isPinned: items.length < 2,
    });

    if (items.length >= limit) break;
  }

  return items;
}

export function parseAbuNews(html = '', limit = 6) {
  const body = stripLayoutChrome(html);
  const seen = new Set();
  const items = [];

  const anchorRe = /<a[^>]+href=["']([^"']*\/haber\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchorRe.exec(body)) !== null) {
    const sourceUrl = normalizeAbuUrl(match[1]);
    if (seen.has(sourceUrl)) continue;

    const rawText = decodeHtmlEntities(match[2].replace(/<[^>]+>/g, ' '))
      .replace(/^Haber\s+/i, '')
      .replace(/\s+İncele$/i, '')
      .trim();

    if (!rawText || rawText.length < 14) continue;
    seen.add(sourceUrl);

    const dateMatch = rawText.match(TURKISH_DATE_RE);
    const date = dateMatch ? dateMatch[1] : 'Güncel';
    const rest = dateMatch ? dateMatch[2].trim() : rawText;

    // Split long news card into headline + summary cleanly
    let title = rest;
    let summary = `ABÜ Haberler & Etkinlikler akışından canlı çekildi (${date}).`;
    if (rest.length > 110) {
      const cut = rest.slice(0, 105).lastIndexOf(' ');
      title = `${rest.slice(0, cut > 40 ? cut : 95).trim()}…`;
      summary = rest.slice(0, 220).trim();
    }

    items.push({
      id: `abu-haber-${items.length + 1}`,
      category: 'Konferans',
      badgeColor: 'bg-[#5B78B4] text-white',
      title,
      department: 'ABÜ Kurumsal İletişim & Etkinlikler',
      date,
      time: 'Haber / Etkinlik',
      location: 'ABÜ Maltepe Kampüsü',
      sourceUrl,
      summary,
      isLiveSynced: true,
      isPinned: false,
    });

    if (items.length >= limit) break;
  }

  return items;
}

export function parseAbuErasmus(html = '', limit = 5) {
  const body = stripLayoutChrome(html);
  const seen = new Set();
  const items = [];

  const anchorRe = /<a[^>]+href=["']([^"']*erasmus[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchorRe.exec(body)) !== null) {
    const sourceUrl = normalizeAbuUrl(match[1]);
    if (seen.has(sourceUrl)) continue;

    const rawText = decodeHtmlEntities(match[2].replace(/<[^>]+>/g, ' '))
      .replace(/^Duyurular\s+/i, '')
      .trim();

    if (!rawText || rawText.length < 16 || rawText.includes('↗')) continue;
    seen.add(sourceUrl);

    let title = rawText;
    let detail = 'Ankara Bilim Üniversitesi Erasmus+ resmi sayfasından doğrulandı.';
    if (rawText.length > 95) {
      const idx = rawText.slice(0, 92).lastIndexOf(' ');
      title = rawText.slice(0, idx > 30 ? idx : 85).trim();
      detail = rawText.slice(0, 220).trim();
    }

    items.push({
      id: `abu-erasmus-${items.length + 1}`,
      title,
      detail,
      sourceUrl,
      date: 'Güncel İlan',
      isLiveSynced: true,
    });

    if (items.length >= limit) break;
  }

  return items;
}

export const VERIFIED_ABU_FACULTY = [
  {
    id: 'prof-mis-1',
    name: 'Dr. Öğr. Üyesi Mehmet Alper Akdemir',
    title: 'Bölüm Başkanı',
    department: 'Yönetim Bilişim Sistemleri (MIS)',
    officeLocation: 'ABÜ Maltepe Kampüsü • MIS Bölümü',
    officeRoom: 'ABÜ Maltepe Kampüsü • MIS Bölümü',
    officeDays: 'Randevu ile',
    officeTime: 'E-posta ile Randevu (11:40–12:20 öğle arası hariç)',
    officeHours: 'E-posta ile Randevu (11:40–12:20 hariç)',
    email: 'mehmetalper.akdemir@ankarabilim.edu.tr',
    sourceUrl: 'https://ankarabilim.edu.tr/akademik-kadro',
    topics: 'Yönetim Bilişim Sistemleri, Dijital Dönüşüm, Bölüm Başkanlığı',
    lunchNote: '11:40 - 12:20 öğle arasında ofiste bulunmamaktadır.',
    isOfficialAbuFaculty: true,
  },
  {
    id: 'prof-mis-2',
    name: 'Doç. Dr. Görkem Erdoğan',
    title: 'Öğretim Üyesi',
    department: 'Yönetim Bilişim Sistemleri (MIS)',
    officeLocation: 'ABÜ Maltepe Kampüsü • MIS Bölümü',
    officeRoom: 'ABÜ Maltepe Kampüsü • MIS Bölümü',
    officeDays: 'Salı & Perşembe',
    officeTime: 'E-posta ile Randevu (11:40–12:20 öğle arası hariç)',
    officeHours: 'E-posta ile Randevu (11:40–12:20 hariç)',
    email: 'gorkem.erdogan@ankarabilim.edu.tr',
    sourceUrl: 'https://ankarabilim.edu.tr/akademik-kadro',
    topics: 'Bilişim Sistemleri, Veri Analitiği, Akademik Danışmanlık',
    lunchNote: '11:40 - 12:20 öğle arasında ofiste bulunmamaktadır.',
    isOfficialAbuFaculty: true,
  },
  {
    id: 'prof-mis-3',
    name: 'Dr. Öğr. Üyesi Irmak Uzun Bayar',
    title: 'Öğretim Üyesi',
    department: 'Yönetim Bilişim Sistemleri (MIS)',
    officeLocation: 'ABÜ Maltepe Kampüsü • MIS Bölümü',
    officeRoom: 'ABÜ Maltepe Kampüsü • MIS Bölümü',
    officeDays: 'Pazartesi & Çarşamba',
    officeTime: 'E-posta ile Randevu (11:40–12:20 öğle arası hariç)',
    officeHours: 'E-posta ile Randevu (11:40–12:20 hariç)',
    email: 'irmak.uzunbayar@ankarabilim.edu.tr',
    sourceUrl: 'https://ankarabilim.edu.tr/akademik-kadro',
    topics: 'İş Analitiği, Proje Yönetimi, Lisans Danışmanlığı',
    lunchNote: '11:40 - 12:20 öğle arasında ofiste bulunmamaktadır.',
    isOfficialAbuFaculty: true,
  },
  {
    id: 'prof-ceng-1',
    name: 'Prof. Dr. Ender Sevinç',
    title: 'Bölüm Başkanı',
    department: 'Bilgisayar Mühendisliği',
    officeLocation: 'Mühendislik ve Mimarlık Fakültesi',
    officeRoom: 'Mühendislik ve Mimarlık Fakültesi',
    officeDays: 'Randevu ile',
    officeTime: 'E-posta ile Randevu (11:40–12:20 öğle arası hariç)',
    officeHours: 'E-posta ile Randevu (11:40–12:20 hariç)',
    email: 'ender.sevinc@ankarabilim.edu.tr',
    sourceUrl: 'https://ankarabilim.edu.tr/akademik-kadro',
    topics: 'Bilgisayar Mühendisliği, Algoritmalar, Bitirme Projeleri',
    lunchNote: '11:40 - 12:20 öğle arasında ofiste bulunmamaktadır.',
    isOfficialAbuFaculty: true,
  },
  {
    id: 'prof-ceng-2',
    name: 'Doç. Dr. Alaa Eleyan',
    title: 'Öğretim Üyesi',
    department: 'Bilgisayar Mühendisliği',
    officeLocation: 'Mühendislik ve Mimarlık Fakültesi',
    officeRoom: 'Mühendislik ve Mimarlık Fakültesi',
    officeDays: 'Randevu ile',
    officeTime: 'E-posta ile Randevu (11:40–12:20 öğle arası hariç)',
    officeHours: 'E-posta ile Randevu (11:40–12:20 hariç)',
    email: 'alaa.eleyan@ankarabilim.edu.tr',
    sourceUrl: 'https://ankarabilim.edu.tr/akademik-kadro',
    topics: 'Yapay Zeka, Bilgisayarlı Görü, Makine Öğrenmesi',
    lunchNote: '11:40 - 12:20 öğle arasında ofiste bulunmamaktadır.',
    isOfficialAbuFaculty: true,
  },
  {
    id: 'prof-swe-1',
    name: 'Doç. Dr. M. Nedim Alpdemir',
    title: 'Bölüm Başkanı',
    department: 'Yazılım Mühendisliği',
    officeLocation: 'Mühendislik ve Mimarlık Fakültesi',
    officeRoom: 'Mühendislik ve Mimarlık Fakültesi',
    officeDays: 'Randevu ile',
    officeTime: 'E-posta ile Randevu (11:40–12:20 öğle arası hariç)',
    officeHours: 'E-posta ile Randevu (11:40–12:20 hariç)',
    email: 'nedim.alpdemir@ankarabilim.edu.tr',
    sourceUrl: 'https://ankarabilim.edu.tr/akademik-kadro',
    topics: 'Yazılım Mimarisi, Dağıtık Sistemler, Yazılım Mühendisliği',
    lunchNote: '11:40 - 12:20 öğle arasında ofiste bulunmamaktadır.',
    isOfficialAbuFaculty: true,
  },
  {
    id: 'prof-swe-2',
    name: 'Doç. Dr. Ayhan Akbaş',
    title: 'Öğretim Üyesi',
    department: 'Yazılım Mühendisliği',
    officeLocation: 'Mühendislik ve Mimarlık Fakültesi',
    officeRoom: 'Mühendislik ve Mimarlık Fakültesi',
    officeDays: 'Randevu ile',
    officeTime: 'E-posta ile Randevu (11:40–12:20 öğle arası hariç)',
    officeHours: 'E-posta ile Randevu (11:40–12:20 hariç)',
    email: 'ayhan.akbas@ankarabilim.edu.tr',
    sourceUrl: 'https://ankarabilim.edu.tr/akademik-kadro',
    topics: 'Yazılım Tasarımı, Test Mühendisliği, Akademik Danışmanlık',
    lunchNote: '11:40 - 12:20 öğle arasında ofiste bulunmamaktadır.',
    isOfficialAbuFaculty: true,
  },
  {
    id: 'prof-swe-3',
    name: 'Dr. Öğr. Üyesi Sarper Alkan',
    title: 'Öğretim Üyesi',
    department: 'Yazılım & Bilgisayar Müh.',
    officeLocation: 'Mühendislik ve Mimarlık Fakültesi',
    officeRoom: 'Mühendislik ve Mimarlık Fakültesi',
    officeDays: 'Randevu ile',
    officeTime: 'E-posta ile Randevu (11:40–12:20 öğle arası hariç)',
    officeHours: 'E-posta ile Randevu (11:40–12:20 hariç)',
    email: 'sarper.alkan@ankarabilim.edu.tr',
    sourceUrl: 'https://ankarabilim.edu.tr/akademik-kadro',
    topics: 'Web Teknolojileri, Uygulama Geliştirme, Staj Danışmanlığı',
    lunchNote: '11:40 - 12:20 öğle arasında ofiste bulunmamaktadır.',
    isOfficialAbuFaculty: true,
  },
];

export const VERIFIED_ABU_FALLBACK = {
  announcements: [
    {
      id: 'abu-fb-1',
      category: 'ABÜ Rektörlük',
      badgeColor: 'bg-[#36517D] text-white',
      title: 'Ankara Bilim Üniversitesi CenterCIF’ten Yapay Zekâ Gençlik Çalıştayı',
      department: 'Ankara Bilim Üniversitesi',
      date: '11 Aralık 2026',
      time: 'Resmi Duyuru',
      location: 'ankarabilim.edu.tr',
      sourceUrl: 'https://ankarabilim.edu.tr/duyurular',
      summary:
        'Ankara Bilim Üniversitesi resmi duyurular sayfasından doğrulanan güncel çalıştay ve etkinlik duyurusu.',
      isLiveSynced: false,
      isPinned: true,
    },
    {
      id: 'abu-fb-2',
      category: 'ABÜ Rektörlük',
      badgeColor: 'bg-[#36517D] text-white',
      title: '2026–2027 Bahar Dönemi Yüksek Lisans Başvuruları Başladı',
      department: 'ABÜ Lisansüstü Eğitim Enstitüsü',
      date: '26 Kasım 2026',
      time: 'Resmi Duyuru',
      location: 'ankarabilim.edu.tr',
      sourceUrl: 'https://ankarabilim.edu.tr/duyurular',
      summary:
        'Lisansüstü program başvuru koşulları ve takvimi ankarabilim.edu.tr üzerinden erişime açılmıştır.',
      isLiveSynced: false,
      isPinned: true,
    },
  ],
  erasmusAlerts: [
    {
      id: 'abu-erasmus-fb-1',
      title: '2026–2027 Akademik Yılı Erasmus+ Öğrenci Öğrenim & Staj Hareketliliği',
      detail:
        'Başvurular Turna Portal üzerinden alınmaktadır. Güncel dil sınavı ve hibe listeleri için resmi ABÜ Erasmus+ sayfasını ziyaret edin.',
      sourceUrl: 'https://erasmus.ankarabilim.edu.tr/',
      date: 'Resmi İlan',
      isLiveSynced: false,
    },
  ],
  academicCalendar: [
    {
      id: 'abu-cal-1',
      title: '2026–2027 Akademik Yılı Resmi Akademik Takvimi',
      detail:
        'Güz ve Bahar dönemi ders başlangıç, ders ekle-bırak, vize, final ve bütünleme sınav tarihleri resmi takvim sayfasında yayımlanmaktadır.',
      sourceUrl: 'https://ankarabilim.edu.tr/ogrenci/hizli-erisim/akademik-takvim',
      date: '2026–2027',
    },
  ],
  faculty: VERIFIED_ABU_FACULTY,
};
