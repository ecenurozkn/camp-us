import React, { useState, useEffect } from 'react';
import {
  BellRing,
  Timer,
  Megaphone,
  PartyPopper,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ExternalLink,
  Plus,
  Building,
  GraduationCap,
  AlertOctagon,
  Mail,
  Globe,
} from 'lucide-react';
import {
  ACADEMIC_ALERTS,
  SOCIAL_CALENDAR_EVENTS,
  ABU_SCHEDULE_RULES,
  STUDENT_AFFAIRS_INFO,
  PROFESSOR_OFFICE_HOURS,
  ABU_CAMPUSES,
  MALTEPE_FLOOR_GUIDE,
} from '../data/mockCampusData';
import CourseScheduleSection from './CourseScheduleSection';
import { sanitizeHttpUrl, sanitizeEmail, sanitizeText } from '../utils/security';

export default function CalendarAnnouncementsTab({
  activeCampusId = 'maltepe',
  initialSubView = 'all',
  announcements,
  onAddAnnouncement,
  currentUser,
  isLunchBreakActive,
  onToggleLunchBreakSimulation,
  courses,
  onAdjustAbsence,
  onAddCourse,
  professors = PROFESSOR_OFFICE_HOURS,
  abuSyncState,
  onSyncFromAbu,
}) {
  const [activeSubView, setActiveSubView] = useState(initialSubView);
  const [announcementCategory, setAnnouncementCategory] = useState('Tümü');
  const [socialViewPeriod, setSocialViewPeriod] = useState('semester');
  const [expandedAlertId, setExpandedAlertId] = useState('alert-exam');
  const [rsvpEvents, setRsvpEvents] = useState(['soc-3', 'soc-6']);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('Tümü');

  // Manual announcement creation form for club leaders
  const [showAddAnnForm, setShowAddAnnForm] = useState(false);
  const [annCategory, setAnnCategory] = useState('ABÜ Rektörlük');
  const [annTitle, setAnnTitle] = useState('');
  const [annDept, setAnnDept] = useState(
    currentUser.titleBadges?.[0] || 'ABÜ Öğrenci Dekanlığı'
  );
  const [annLocation, setAnnLocation] = useState('ABÜ Konferans Salonu A');
  const [annSummary, setAnnSummary] = useState('');

  useEffect(() => {
    if (initialSubView) {
      setActiveSubView(initialSubView);
    }
  }, [initialSubView]);

  const professorDepts = [
    'Tümü',
    ...Array.from(new Set(professors.map((p) => p.department))),
  ];
  const filteredProfessors =
    selectedDeptFilter === 'Tümü'
      ? professors
      : professors.filter((p) => p.department === selectedDeptFilter);

  const handleManualAnnouncementSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = sanitizeText(annTitle, 140);
    const cleanSummary = sanitizeText(annSummary, 400);
    if (!cleanTitle || !cleanSummary) return;

    onAddAnnouncement({
      id: `ann-custom-${Date.now()}`,
      category: annCategory,
      badgeColor:
        annCategory === 'Konferans'
          ? 'bg-[#7D71C4] text-white'
          : 'bg-[#36517D] text-white',
      title: cleanTitle,
      department: sanitizeText(annDept, 80) || 'ABÜ Öğrenci Toplulukları',
      date: 'Bugün',
      time: '14:00',
      location: sanitizeText(annLocation, 80) || 'Maltepe Kampüsü',
      sourceUrl: 'https://ankarabilim.edu.tr/duyurular',
      summary: cleanSummary,
      isPinned: true,
    });

    setAnnTitle('');
    setAnnSummary('');
    setShowAddAnnForm(false);
  };

  const toggleRsvp = (eventId) => {
    setRsvpEvents((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  };

  const filteredAnnouncements =
    announcementCategory === 'Tümü'
      ? announcements
      : announcements.filter((a) => a.category === announcementCategory);

  const filteredSocialEvents =
    socialViewPeriod === 'semester'
      ? SOCIAL_CALENDAR_EVENTS
      : SOCIAL_CALENDAR_EVENTS.filter((e) => e.monthKey === socialViewPeriod);

  const isLive = abuSyncState?.mode === 'live';
  const isSyncing = Boolean(abuSyncState?.loading);
  const syncedTimeLabel = abuSyncState?.syncedAt
    ? new Date(abuSyncState.syncedAt).toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="space-y-6 pb-12">
      {/* Top ABÜ Live Sync Header & Transparent Official Source Status */}
      <div className="glass-card rounded-[32px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-black text-[#36517D]">
                ABÜ Akademik Takvim, Kadro & Resmi Duyurular
              </h2>
              <a
                href="https://ankarabilim.edu.tr"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#36517D] text-[#DCE8FF] text-[11px] font-bold hover:text-white transition"
              >
                <span>ankarabilim.edu.tr</span>
                <ExternalLink className="w-3 h-3 text-[#E6E2FF]" />
              </a>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-black border ${
                  isLive
                    ? 'bg-emerald-500/15 text-emerald-900 border-emerald-500/35'
                    : 'bg-amber-500/15 text-amber-900 border-amber-500/35'
                }`}
                title="Vercel Serverless API 30 dk önbellekli — ABÜ sunucusuna ek yük bindirmez"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isLive ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                {isLive
                  ? `Canlı: ankarabilim.edu.tr${syncedTimeLabel ? ` (${syncedTimeLabel})` : ''}`
                  : 'Doğrulanmış Yedek Veri'}
              </span>
            </div>
            <p className="text-xs text-[#5B6E8C] font-medium mt-1">
              Resmi kaynaklar: Duyurular, Akademik Takvim, Erasmus+ ve Akademik Kadro • 30 dk önbellekli • Dersler: 09:00–18:10 • Öğle Arası: 11:40–12:20
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleLunchBreakSimulation}
              className={`px-3.5 py-2.5 rounded-full text-xs font-black inline-flex items-center gap-1.5 transition shadow-sm ${
                isLunchBreakActive
                  ? 'bg-amber-500 text-white'
                  : 'bg-white text-[#36517D] border border-[#DCE5F5]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>
                {isLunchBreakActive
                  ? '11:40-12:20 Öğle Arası: AÇIK'
                  : '11:40-12:20 Öğle Arasını Test Et'}
              </span>
            </button>

            <button
              type="button"
              onClick={onSyncFromAbu}
              disabled={isSyncing}
              className="px-4 py-2.5 rounded-full bg-[#36517D] hover:bg-[#2C4369] text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-md transition"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#E6E2FF] ${
                  isSyncing ? 'animate-spin' : ''
                }`}
              />
              <span>
                {isSyncing
                  ? 'ankarabilim.edu.tr Eşitleniyor...'
                  : 'ABÜ Resmi Sitesinden Senkronize Et'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddAnnForm((prev) => !prev)}
              className="px-4 py-2.5 rounded-full bg-[#7D71C4] hover:bg-[#675AB2] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-md transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Manuel Duyuru Ekle</span>
            </button>
          </div>
        </div>

        {abuSyncState?.lastNotice && (
          <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-600/30 text-emerald-950 text-xs font-extrabold flex items-center justify-between gap-2 flex-wrap">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{abuSyncState.lastNotice}</span>
            </span>
            <a
              href="https://ankarabilim.edu.tr/duyurular"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-black text-[#36517D] underline inline-flex items-center gap-1"
            >
              <span>Resmi Duyurular</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}

        {showAddAnnForm && (
          <form
            onSubmit={handleManualAnnouncementSubmit}
            className="glass-tile p-4 rounded-3xl space-y-3 border border-[#7D71C4]/40"
          >
            <h4 className="text-xs font-black text-[#36517D]">
              Topluluk Yöneticisi / İdari Manuel Duyuru Ekleme Paneli:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={annCategory}
                onChange={(e) => setAnnCategory(e.target.value)}
                className="px-3 py-2 rounded-2xl bg-white border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
              >
                <option>ABÜ Rektörlük</option>
                <option>Konferans</option>
                <option>Erasmus & Uluslararası</option>
                <option>Bölüm Duyurusu</option>
              </select>
              <input
                type="text"
                value={annDept}
                onChange={(e) => setAnnDept(e.target.value)}
                placeholder="Birim / Topluluk Adı"
                className="px-3 py-2 rounded-2xl bg-white border border-[#DCE5F5] text-xs font-semibold text-[#36517D]"
              />
              <input
                type="text"
                value={annLocation}
                onChange={(e) => setAnnLocation(e.target.value)}
                placeholder="Konum (Örn: Konferans Salonu A)"
                className="px-3 py-2 rounded-2xl bg-white border border-[#DCE5F5] text-xs font-semibold text-[#36517D]"
              />
            </div>
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Duyuru veya Konferans Başlığı..."
              className="w-full px-3.5 py-2 rounded-2xl bg-white border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
            />
            <textarea
              rows={2}
              value={annSummary}
              onChange={(e) => setAnnSummary(e.target.value)}
              placeholder="Duyuru içeriği ve detayları..."
              className="w-full p-3 rounded-2xl bg-white border border-[#DCE5F5] text-xs text-[#36517D]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddAnnForm(false)}
                className="px-3 py-1.5 rounded-xl bg-white text-xs font-bold text-[#5B6E8C]"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[#36517D] text-white text-xs font-extrabold"
              >
                Duyuru Panosuna Ekle
              </button>
            </div>
          </form>
        )}

        {/* Sub-view Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto bg-[#36517D]/10 p-1.5 rounded-2xl">
          {[
            { id: 'all', label: 'Tümü' },
            { id: 'schedule', label: '📚 Ders Programım' },
            { id: 'office', label: '🏛️ Öğrenci İşleri & Kadro' },
            { id: 'academic', label: '⏱️ Takvim & Erasmus' },
            { id: 'announcements', label: '📢 ABÜ Duyurular' },
            { id: 'social', label: '🎉 Sosyal Takvim' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubView(tab.id)}
              className={`py-2 px-3.5 rounded-xl text-xs font-black whitespace-nowrap transition ${
                activeSubView === tab.id
                  ? 'bg-[#36517D] text-white shadow-sm'
                  : 'text-[#36517D] hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KİŞİSEL DERS PROGRAMIM & DEVAMSIZLIK SAYACI */}
      {(activeSubView === 'all' || activeSubView === 'schedule') && (
        <CourseScheduleSection
          courses={courses}
          onAdjustAbsence={onAdjustAbsence}
          onAddCourse={onAddCourse}
          isLunchBreakActive={isLunchBreakActive}
        />
      )}

      {/* MALTEPE KAMPÜSÜ 0-1-2. KAT & A-B-C GİRİŞ REHBERİ + KIZILAY HAZIRLIK BİLGİSİ */}
      {(activeSubView === 'all' || activeSubView === 'office') && (
        <section className="glass-card rounded-[32px] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-black text-[#36517D]">
                  🏛️ ABÜ Kampüs & Bina Kat Rehberi (2 Kampüs)
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#36517D] text-[#E6E2FF] text-[10px] font-black">
                  Seçili: {(ABU_CAMPUSES[activeCampusId] || ABU_CAMPUSES.maltepe).name}
                </span>
              </div>
              <p className="text-xs text-[#5B6E8C] font-medium mt-0.5">
                Demirtepe’deki Maltepe Kampüsü tek bina olup 0 (-1), 1 (Zemin) ve 2. kattan oluşur • Kızılay’da Hazırlık Binası bulunur
              </p>
            </div>
          </div>

          {/* 3 Floors of Maltepe Building */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {MALTEPE_FLOOR_GUIDE.map((fl) => (
              <div
                key={fl.id}
                className="p-4 rounded-3xl glass-tile flex flex-col justify-between space-y-2.5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-black ${fl.colorClass}`}>
                      {fl.floorTitle}
                    </span>
                    <span className="text-[11px] font-extrabold text-[#36517D]">
                      {fl.entranceBadge}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {fl.units.map((u) => (
                      <span
                        key={u}
                        className="px-2.5 py-1 rounded-xl bg-white border border-[#DCE5F5] text-[11px] font-bold text-[#36517D]"
                      >
                        • {u}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-[#5B6E8C] font-medium leading-relaxed pt-1 border-t border-[#DCE5F5]">
                  {fl.note}
                </p>
              </div>
            ))}
          </div>

          {/* Kızılay Hazırlık Binası Strip */}
          <div className="p-3.5 rounded-2xl bg-[#36517D]/10 border border-[#DCE5F5] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-black text-[#36517D]">
              📘 2. Kampüs — Kızılay Hazırlık Binası:
            </span>
            <span className="text-[#5B6E8C] font-semibold">
              İngilizce Hazırlık Okulu • Dersler 09:00–18:10 (Öğle Arası 11:40–12:20) • Demirtepe Maltepe Kampüsüne yürüyüş mesafesinde
            </span>
          </div>
        </section>
      )}

      {/* ÖĞRENCİ İŞLERİ, DERS SAATLERİ (09:00-18:10) VE GERÇEK ABÜ AKADEMİK KADROSU */}
      {(activeSubView === 'all' || activeSubView === 'office') && (
        <section className="glass-card rounded-[32px] p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Öğrenci İşleri & Ders Blokları */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#36517D] text-[#E6E2FF] flex items-center justify-center shrink-0">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-[#36517D]">
                      {STUDENT_AFFAIRS_INFO.unitName}
                    </h3>
                    <p className="text-xs text-[#5B6E8C] font-medium">
                      Mesai: {STUDENT_AFFAIRS_INFO.workingHours} • Öğle Arası:{' '}
                      {STUDENT_AFFAIRS_INFO.lunchBreakHours}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-black ${
                    isLunchBreakActive
                      ? 'bg-rose-600 text-white'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {isLunchBreakActive
                    ? `⛔ ${STUDENT_AFFAIRS_INFO.lunchBreakClosedBadge}`
                    : '✅ Hizmete Açık'}
                </span>
              </div>

              <div
                className={`p-4 rounded-2xl border ${
                  isLunchBreakActive
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-950'
                    : 'bg-white border-[#DCE5F5] text-[#36517D]'
                }`}
              >
                <p className="text-xs font-black">
                  {isLunchBreakActive
                    ? `⚠️ ${STUDENT_AFFAIRS_INFO.lunchBreakClosedNote}`
                    : 'Öğrenci İşleri bankoları 09:00 - 11:40 ve 12:20 - 17:30 saatleri arasında açıktır (11:40 - 12:20 öğle arası kapalıdır).'}
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#5B6E8C]">
                  ABÜ Günlük Ders & Öğle Arası Çizelgesi (09:00 - 18:10)
                </p>
                {ABU_SCHEDULE_RULES.dailyBlocks.map((b) => (
                  <div
                    key={b.id}
                    className={`px-3.5 py-2 rounded-2xl text-xs flex items-center justify-between gap-2 ${
                      b.type === 'lunch'
                        ? 'bg-amber-500/20 border border-amber-500/40 text-amber-950 font-black'
                        : 'glass-tile text-[#36517D] font-bold'
                    }`}
                  >
                    <span>
                      {b.label} ({b.time})
                    </span>
                    <span className="text-[11px] text-[#5B6E8C] text-right">
                      {b.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Gerçek ABÜ Akademik Kadrosu & Hibrit Ofis Saatleri */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#7D71C4] text-white flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-black text-[#36517D]">
                        ABÜ Akademik Kadro & Ofis Saatleri
                      </h3>
                      <a
                        href="https://ankarabilim.edu.tr/akademik-kadro"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#36517D]/10 text-[#36517D] text-[10px] font-black hover:bg-[#36517D] hover:text-white transition"
                      >
                        <span>Resmi Kadro</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                    <p className="text-xs text-[#5B6E8C] font-medium">
                      Gerçek ABÜ öğretim üyeleri • Ofis saatleri SKS Panelinden anlık güncellenebilir
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-950 text-xs font-extrabold flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  11:40 - 12:20 Öğle Arası Notu: Akademisyenlerimiz bu saat aralığında ofislerinde bulunmamaktadır.
                </span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {professorDepts.map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDeptFilter(dept)}
                    className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition ${
                      selectedDeptFilter === dept
                        ? 'bg-[#36517D] text-white border-[#36517D]'
                        : 'bg-white text-[#36517D] border-[#DCE5F5]'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredProfessors.map((prof) => (
                  <div
                    key={prof.id}
                    className="p-4 rounded-3xl glass-tile flex flex-col justify-between space-y-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#36517D]/10 text-[#36517D] text-[10px] font-black">
                          {prof.department}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            isLunchBreakActive
                              ? 'bg-amber-500 text-white'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {isLunchBreakActive ? '☕ Öğle Arasında' : '✅ Müsait'}
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-black text-[#36517D]">
                        {prof.name}
                      </h4>
                      <p className="text-[11px] font-bold text-[#7D71C4]">
                        {prof.title}
                      </p>
                      <p className="text-[11px] font-bold text-[#5B6E8C]">
                        📍 {prof.officeRoom || prof.officeLocation}
                      </p>
                      <p className="text-[11px] font-extrabold text-[#36517D]">
                        🕒 {prof.officeDays} • {prof.officeHours || prof.officeTime}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#DCE5F5] text-[11px]">
                      {sanitizeEmail(prof.email) ? (
                        <a
                          href={`mailto:${sanitizeEmail(prof.email)}`}
                          className="font-bold text-[#36517D] hover:text-[#7D71C4] inline-flex items-center gap-1 truncate"
                        >
                          <Mail className="w-3 h-3 shrink-0" />
                          <span className="truncate">{sanitizeEmail(prof.email)}</span>
                        </a>
                      ) : (
                        <span className="text-[#5B6E8C] font-semibold">E-posta yok</span>
                      )}
                      <a
                        href={sanitizeHttpUrl(
                          prof.sourceUrl,
                          'https://ankarabilim.edu.tr/akademik-kadro'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] font-black text-[#7D71C4] hover:underline inline-flex items-center gap-0.5 shrink-0"
                      >
                        <span>ABÜ</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 1. AKADEMİK TAKVİM, ERASMUS+ (CANLI ANKARABILIM.EDU.TR) & KRİTİK GERİ SAYIMLAR */}
      {(activeSubView === 'all' || activeSubView === 'academic') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1 flex-wrap gap-2">
            <div className="flex items-center gap-2 text-[#233554]">
              <BellRing className="w-4 h-4 text-[#7D71C4]" />
              <h3 className="text-sm sm:text-base font-black">
                ABÜ Resmi Akademik Takvim, Erasmus+ & Kritik Geri Sayımlar
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="https://ankarabilim.edu.tr/ogrenci/hizli-erisim/akademik-takvim"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-black text-[#36517D] bg-white border border-[#DCE5F5] px-3 py-1 rounded-full inline-flex items-center gap-1 hover:border-[#7D71C4] transition"
              >
                <span>Akademik Takvim ↗</span>
              </a>
              <a
                href="https://erasmus.ankarabilim.edu.tr/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-black text-white bg-[#7D71C4] px-3 py-1 rounded-full inline-flex items-center gap-1 hover:bg-[#675AB2] transition"
              >
                <span>Erasmus+ Portalı ↗</span>
              </a>
            </div>
          </div>

          {/* Live Synced Official Erasmus+ & Academic Calendar Strip */}
          {((abuSyncState?.erasmusAlerts?.length || 0) > 0 ||
            (abuSyncState?.academicCalendar?.length || 0) > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(abuSyncState?.academicCalendar || []).slice(0, 2).map((cal) => (
                <div
                  key={cal.id}
                  className="glass-card rounded-[28px] p-5 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#36517D] text-[#E6E2FF] text-[10px] font-black">
                        📅 Resmi Akademik Takvim
                      </span>
                      <span className="text-[11px] font-bold text-[#5B6E8C]">
                        {cal.date}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-[#36517D]">
                      {cal.title}
                    </h4>
                    <p className="text-xs text-[#5B6E8C] leading-relaxed">
                      {cal.detail}
                    </p>
                  </div>
                  <a
                    href={sanitizeHttpUrl(
                      cal.sourceUrl,
                      'https://ankarabilim.edu.tr/ogrenci/hizli-erisim/akademik-takvim'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-black text-[#7D71C4] hover:underline pt-1"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Resmi Kaynak: ankarabilim.edu.tr</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}

              {(abuSyncState?.erasmusAlerts || []).slice(0, 2).map((er) => (
                <div
                  key={er.id}
                  className="glass-card rounded-[28px] p-5 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#7D71C4] text-white text-[10px] font-black">
                        🌍 Resmi Erasmus+ İlanı
                      </span>
                      <span className="text-[11px] font-bold text-[#5B6E8C]">
                        {er.date}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-[#36517D]">
                      {er.title}
                    </h4>
                    <p className="text-xs text-[#5B6E8C] leading-relaxed">
                      {er.detail}
                    </p>
                  </div>
                  <a
                    href={sanitizeHttpUrl(er.sourceUrl, 'https://erasmus.ankarabilim.edu.tr/')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-black text-[#7D71C4] hover:underline pt-1"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Resmi Kaynak: ankarabilim.edu.tr</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          )}

          {/* Static Student Critical Q&A Cards with Countdowns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ACADEMIC_ALERTS.map((alert) => {
              const isExpanded = expandedAlertId === alert.id;
              return (
                <div
                  key={alert.id}
                  className="glass-card rounded-[28px] p-5 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-0.5 rounded-full bg-[#36517D] text-[#E6E2FF] text-[10px] font-black">
                        {alert.statusBadge}
                      </span>
                      <span className="text-xs font-extrabold text-[#5B6E8C]">
                        📅 {alert.dateText}
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-black text-[#36517D]">
                      “{alert.question}”
                    </h4>

                    <p className="text-xs font-extrabold text-[#7D71C4]">
                      {alert.answerTitle}
                    </p>
                    <p className="text-xs text-[#2C4369] leading-relaxed">
                      {alert.answerDetail}
                    </p>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between p-3 rounded-2xl glass-tile">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#7D71C4] text-white flex items-center justify-center shrink-0">
                          <Timer className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[10px] font-extrabold uppercase text-[#5B6E8C]">
                            {alert.countdownLabel}
                          </p>
                          <p className="text-xs sm:text-sm font-black text-[#36517D]">
                            {alert.countdownDays} Gün {alert.countdownHours} Saat Kaldı
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedAlertId(isExpanded ? null : alert.id)
                        }
                        className="text-xs font-black text-[#36517D] hover:text-[#7D71C4] inline-flex items-center gap-0.5"
                      >
                        <span>Detay</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="p-3 rounded-2xl bg-[#36517D] text-[#DCE8FF] text-xs leading-relaxed">
                        <strong className="text-white">Not:</strong> {alert.extraNotes}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. SOSYAL FAALİYET TAKVİMİ + RESMİ ANKARABILIM.EDU.TR DUYURU PANOSU */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {(activeSubView === 'all' || activeSubView === 'social') && (
          <section
            className={`${
              activeSubView === 'social' ? 'lg:col-span-12' : 'lg:col-span-6'
            } glass-card rounded-[32px] p-5 space-y-4`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#7D71C4] text-white flex items-center justify-center shrink-0">
                <PartyPopper className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-[#36517D]">
                  ABÜ Sosyal Faaliyet Takvimi
                </h3>
                <p className="text-xs text-[#5B6E8C] font-medium">
                  Halloween Partisi, Sinema Günü ve Mayıs Bahar Şenliği
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {[
                { id: 'semester', label: '🗓️ Tüm Dönem' },
                { id: '2026-10', label: '🎃 Halloween' },
                { id: '2026-11', label: '🍂 Kasım' },
                { id: '2026-12', label: '🎬 Aralık Sinema' },
                { id: '2027-05', label: '🌸 Mayıs Şenliği' },
              ].map((period) => (
                <button
                  key={period.id}
                  type="button"
                  onClick={() => setSocialViewPeriod(period.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition ${
                    socialViewPeriod === period.id
                      ? 'bg-[#36517D] text-white border-[#36517D]'
                      : 'bg-white text-[#36517D] border-[#DCE5F5]'
                  }`}
                >
                  {period.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredSocialEvents.map((ev) => {
                const isJoined = rsvpEvents.includes(ev.id);
                return (
                  <div
                    key={ev.id}
                    className="p-4 rounded-3xl glass-tile flex items-start gap-3.5"
                  >
                    <div
                      className={`w-14 h-16 rounded-2xl bg-gradient-to-br ${ev.color} text-white flex flex-col items-center justify-center shrink-0 shadow-sm`}
                    >
                      <span className="text-[10px] font-black uppercase">
                        {ev.monthShort}
                      </span>
                      <span className="text-lg font-black leading-none my-0.5">
                        {ev.day}
                      </span>
                      <span className="text-xs leading-none">{ev.emoji}</span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${ev.bgSoft}`}
                        >
                          {ev.monthName} • {ev.category}
                        </span>
                        <span className="text-[11px] font-bold text-[#5B6E8C]">
                          👥 {ev.attendeesCount + (isJoined ? 1 : 0)} Katılımcı
                        </span>
                      </div>

                      <h4 className="text-sm font-black text-[#36517D]">
                        {ev.title}
                      </h4>
                      <p className="text-xs text-[#5B6E8C] leading-relaxed">
                        {ev.description}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] font-bold text-[#36517D]">
                          🕒 {ev.time} • 📍 {ev.location}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleRsvp(ev.id)}
                          className={`px-3 py-1 rounded-full text-[11px] font-black transition ${
                            isJoined
                              ? 'bg-[#36517D] text-white'
                              : 'bg-[#7D71C4] text-white'
                          }`}
                        >
                          {isJoined ? '✓ Takvimimde' : '+ Takvime Ekle'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {(activeSubView === 'all' || activeSubView === 'announcements') && (
          <section
            className={`${
              activeSubView === 'announcements' ? 'lg:col-span-12' : 'lg:col-span-6'
            } glass-card rounded-[32px] p-5 space-y-4`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#36517D] text-[#E6E2FF] flex items-center justify-center shrink-0">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-[#36517D]">
                    ABÜ Resmi Duyuru & Haber Panosu ({filteredAnnouncements.length})
                  </h3>
                  <p className="text-xs text-[#5B6E8C] font-medium">
                    Doğrudan ankarabilim.edu.tr kaynaklı güncel duyurular
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {[
                'Tümü',
                'ABÜ Rektörlük',
                'Konferans',
                'Erasmus & Uluslararası',
                'Bölüm Duyurusu',
              ].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAnnouncementCategory(cat)}
                  className={`px-3 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap border transition ${
                    announcementCategory === cat
                      ? 'bg-[#7D71C4] text-white border-[#7D71C4]'
                      : 'bg-white text-[#36517D] border-[#DCE5F5]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredAnnouncements.map((ann) => (
                <div
                  key={ann.id}
                  className="p-4 rounded-3xl glass-tile space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${ann.badgeColor}`}
                      >
                        {ann.category}
                      </span>
                      {ann.isLiveSynced && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-900 border border-emerald-500/30 text-[10px] font-black">
                          🟢 Canlı ABÜ
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-[#5B6E8C]">
                      {ann.date} • {ann.time}
                    </span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-black text-[#36517D] leading-snug">
                    {ann.title}
                  </h4>
                  <p className="text-xs text-[#5B6E8C] leading-relaxed">
                    {ann.summary}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#36517D] pt-1.5 border-t border-[#DCE5F5]">
                    <span>🏛️ {ann.department}</span>
                    <a
                      href={sanitizeHttpUrl(
                        ann.sourceUrl,
                        'https://ankarabilim.edu.tr/duyurular'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#7D71C4] hover:underline font-black"
                    >
                      <span>Resmi Kaynak: ankarabilim.edu.tr</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
