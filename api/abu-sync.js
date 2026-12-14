import {
  ABU_BASE_URL,
  parseAbuAnnouncements,
  parseAbuNews,
  parseAbuErasmus,
  VERIFIED_ABU_FACULTY,
  VERIFIED_ABU_FALLBACK,
} from './abuParser.js';

const CACHE_SECONDS = 1800; // 30-minute edge cache to protect ankarabilim.edu.tr

async function fetchWithTimeout(url, timeoutMs = 5500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'CampUs-ABU-Official-Sync/1.0 (+https://ankarabilim.edu.tr)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

export async function buildAbuSyncPayload() {
  const [duyurularRes, haberlerRes, erasmusRes, takvimRes] =
    await Promise.allSettled([
      fetchWithTimeout(`${ABU_BASE_URL}/duyurular`),
      fetchWithTimeout(`${ABU_BASE_URL}/haberler`),
      fetchWithTimeout(`${ABU_BASE_URL}/ara?keyword=Erasmus`),
      fetchWithTimeout(`${ABU_BASE_URL}/ogrenci/hizli-erisim/akademik-takvim`),
    ]);

  const liveAnnouncements =
    duyurularRes.status === 'fulfilled'
      ? parseAbuAnnouncements(duyurularRes.value, 8)
      : [];

  const liveNews =
    haberlerRes.status === 'fulfilled'
      ? parseAbuNews(haberlerRes.value, 4)
      : [];

  const liveErasmus =
    erasmusRes.status === 'fulfilled'
      ? parseAbuErasmus(erasmusRes.value, 4)
      : [];

  const calendarReachable = takvimRes.status === 'fulfilled';

  const combinedAnnouncements = [...liveAnnouncements, ...liveNews];
  const isLive = combinedAnnouncements.length > 0 || liveErasmus.length > 0;

  return {
    mode: isLive ? 'live' : 'fallback',
    syncedAt: new Date().toISOString(),
    sourceDomain: ABU_BASE_URL,
    cacheSeconds: CACHE_SECONDS,
    adapterNote:
      'Bilgi İşlem Daire Başkanlığı resmi JSON/RSS API uç noktasına tek dosyadan geçilebilir adaptör mimarisi.',
    sources: {
      announcements: liveAnnouncements.length > 0 ? 'live' : 'fallback',
      news: liveNews.length > 0 ? 'live' : 'fallback',
      erasmus: liveErasmus.length > 0 ? 'live' : 'fallback',
      calendar: calendarReachable ? 'live' : 'fallback',
      faculty: 'verified',
    },
    announcements:
      combinedAnnouncements.length > 0
        ? combinedAnnouncements
        : VERIFIED_ABU_FALLBACK.announcements,
    erasmusAlerts:
      liveErasmus.length > 0
        ? liveErasmus
        : VERIFIED_ABU_FALLBACK.erasmusAlerts,
    academicCalendar: [
      {
        id: 'abu-cal-official',
        title: 'ABÜ 2026–2027 Resmi Akademik Takvimi',
        detail:
          'Ders başlangıç, ekle-bırak, vize, final ve bütünleme tarihleri resmi ankarabilim.edu.tr akademik takvim sayfasından erişilebilir.',
        sourceUrl: `${ABU_BASE_URL}/ogrenci/hizli-erisim/akademik-takvim`,
        date: '2026–2027',
        isLiveSynced: calendarReachable,
      },
      ...liveAnnouncements
        .filter((a) => /sınav|kayıt|takvim|kar yağışı|dönem|başvuru/i.test(a.title))
        .slice(0, 3)
        .map((a) => ({
          id: `cal-${a.id}`,
          title: a.title,
          detail: a.summary,
          sourceUrl: a.sourceUrl,
          date: a.date,
          isLiveSynced: true,
        })),
    ],
    faculty: VERIFIED_ABU_FACULTY,
  };
}

export default async function handler(req, res) {
  res.setHeader(
    'Cache-Control',
    `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=${CACHE_SECONDS * 2}`
  );
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  try {
    const payload = await buildAbuSyncPayload();
    return res.status(200).json(payload);
  } catch {
    return res.status(200).json({
      mode: 'fallback',
      syncedAt: new Date().toISOString(),
      sourceDomain: ABU_BASE_URL,
      cacheSeconds: CACHE_SECONDS,
      sources: {
        announcements: 'fallback',
        news: 'fallback',
        erasmus: 'fallback',
        calendar: 'fallback',
        faculty: 'verified',
      },
      ...VERIFIED_ABU_FALLBACK,
    });
  }
}
