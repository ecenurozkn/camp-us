import React, { useState } from 'react';
import {
  Building2,
  BookOpen,
  Film,
  Library,
  Utensils,
  Users,
  ChevronRight,
  Clock,
  SlidersHorizontal,
  AlertTriangle,
  CheckCircle2,
  Coffee,
  Plus,
  ShieldAlert,
  ThumbsUp,
  BarChart3,
  HeartPulse,
  Briefcase,
  BookOpenCheck,
  MapPin,
  Wrench,
  Lock,
  Sparkles,
} from 'lucide-react';
import {
  STATUS_OPTIONS,
  CAMPUS_STATUS_MODES,
  CAFETERIA_MENUS,
  ABU_SCHEDULE_RULES,
  STUDENT_AFFAIRS_INFO,
  ABU_CAMPUSES,
} from '../data/mockCampusData';
import { sanitizeText } from '../utils/security';

export default function DashboardTab({
  activeCampusId = 'maltepe',
  onChangeActiveCampus,
  currentUser,
  onUpdateMyStatus,
  campusModeId,
  onChangeCampusMode,
  isLunchBreakActive,
  onToggleLunchBreakSimulation,
  courses,
  escalatorState,
  onUpdateEscalator,
  gardenDeals,
  onAddGardenDeal,
  onLikeGardenDeal,
  safetyReports,
  cultureData,
  libraryData,
  onToggleStudyRoom,
  students,
  onOpenNetworkModal,
  onOpenCafeteriaModal,
  onOpenInfirmaryModal,
  onNavigateTab,
}) {
  const [showModeSwitcher, setShowModeSwitcher] = useState(false);
  const [showAddDealForm, setShowAddDealForm] = useState(false);
  const [dealVendor, setDealVendor] = useState('Coffee Hub');
  const [dealTag, setDealTag] = useState('%50 İNDİRİM');
  const [dealTitle, setDealTitle] = useState('');
  const [dealDesc, setDealDesc] = useState('');

  const activeCampus = ABU_CAMPUSES[activeCampusId] || ABU_CAMPUSES.maltepe;

  const currentCampusMode =
    CAMPUS_STATUS_MODES.find((m) => m.id === campusModeId) ||
    CAMPUS_STATUS_MODES[0];

  const nextCourse = courses.find((c) => c.isNextClass) || courses[0];
  const nextCourseRemaining = nextCourse
    ? Math.max(0, nextCourse.absenceLimit - nextCourse.absencesUsed)
    : 4;

  const occupancyPercent = Math.round(
    (libraryData.currentUsers / libraryData.totalCapacity) * 100
  );

  const occMeta =
    occupancyPercent < 40
      ? {
          label: 'Tenha',
          badgeClass: 'bg-emerald-500/20 text-emerald-950 border-emerald-600/30',
          barClass: 'from-emerald-600 to-teal-500',
        }
      : occupancyPercent < 75
      ? {
          label: 'Orta',
          badgeClass: 'bg-amber-500/25 text-amber-950 border-amber-600/35',
          barClass: 'from-[#7D71C4] to-amber-500',
        }
      : {
          label: 'Yoğun',
          badgeClass: 'bg-rose-500/20 text-rose-950 border-rose-600/30',
          barClass: 'from-rose-600 to-red-600',
        };

  const calcAvg = (reviews) => {
    if (!reviews || !reviews.length) return '5.0';
    return (
      reviews.reduce((acc, r) => acc + Number(r.rating || 5), 0) / reviews.length
    ).toFixed(1);
  };

  const todayMenu = CAFETERIA_MENUS[0];
  const bookAvg = calcAvg(cultureData.book.reviews);
  const movieAvg = calcAvg(cultureData.movie.reviews);

  const approvedActiveSafetyCount = safetyReports.filter(
    (r) => !r.isResolved && r.isApprovedForStudents && r.ticketType === 'safety'
  ).length;

  const allStudentsWithCurrent = [
    currentUser,
    ...students.filter((s) => s.email !== currentUser.email),
  ];

  const handleCreateDeal = (e) => {
    e.preventDefault();
    const cleanTitle = sanitizeText(dealTitle, 120);
    const cleanTag = sanitizeText(dealTag, 30);
    const cleanDesc = sanitizeText(dealDesc, 260);
    if (!cleanTitle) return;
    onAddGardenDeal({
      id: `deal-${Date.now()}`,
      vendor: dealVendor,
      vendorBadge:
        dealVendor === 'Coffee Hub'
          ? '☕ Coffee Hub Bahçe'
          : '🛒 MigrosJet Kampüs',
      vendorColor:
        dealVendor === 'Coffee Hub'
          ? 'from-[#436294] to-[#5E7EB3]'
          : 'from-[#7E72C4] to-[#6356AC]',
      accentTag: cleanTag || 'ÖZEL FIRSAT',
      title: cleanTitle,
      description:
        cleanDesc ||
        `${dealVendor} bahçe şubesinde ABÜ öğrencilerine özel kampanya.`,
      validUntil: 'Bugün geçerli',
      addedBy: currentUser.name,
      likes: 1,
      likedByMe: true,
    });
    setDealTitle('');
    setDealDesc('');
    setShowAddDealForm(false);
  };

  return (
    <div className="space-y-5 sm:space-y-6 pb-10">
      {/* 1. HERO ROW: KAMPÜS CANLI DURUMU (7 cols) + SIRADAKİ DERSİM WIDGET'I (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section
          className={`lg:col-span-7 rounded-[32px] p-5 sm:p-6 border flex flex-col justify-between gap-4 ${
            currentCampusMode.isOpen
              ? 'glass-petrol text-white'
              : 'bg-gradient-to-r from-rose-800 via-red-800 to-orange-800 text-white border-rose-400/40'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 border border-white/30">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white text-[#36517D] text-xs font-black">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        currentCampusMode.isOpen ? 'bg-emerald-500' : 'bg-rose-600'
                      }`}
                    />
                    ABÜ: {currentCampusMode.badge}
                  </span>
                  <span className="text-[11px] font-extrabold text-[#DCE8FF] bg-white/10 px-2.5 py-0.5 rounded-full">
                    🕘 {ABU_SCHEDULE_RULES.classStart} – {ABU_SCHEDULE_RULES.classEnd}
                  </span>
                  <span
                    className={`text-[11px] font-black px-2.5 py-0.5 rounded-full ${
                      isLunchBreakActive
                        ? 'bg-[#7D71C4] text-white'
                        : 'bg-white/10 text-amber-200'
                    }`}
                  >
                    🍽️ Öğle Arası: {ABU_SCHEDULE_RULES.lunchStart}–{ABU_SCHEDULE_RULES.lunchEnd}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-black leading-snug">
                  {activeCampusId === 'kizilay'
                    ? `ABÜ ${activeCampus.name} • ${currentCampusMode.isOpen ? 'Açık (09:00 – 18:10)' : currentCampusMode.badge}`
                    : currentCampusMode.title}
                </h2>
                <p className="text-xs text-white/90 leading-relaxed">
                  📍 <strong>{activeCampus.subtitle}</strong> — {activeCampus.entrancesSummary}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowModeSwitcher((prev) => !prev)}
              className="shrink-0 p-2 rounded-2xl bg-white/20 hover:bg-white/30 text-white border border-white/25 transition"
              title="Kampüs Durumunu Test Et"
            >
              <SlidersHorizontal className="w-4 h-4 text-white" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/20 text-xs">
            <span className="text-[#DCE8FF] flex items-center gap-1.5 font-semibold">
              <Clock className="w-3.5 h-3.5 text-white" />
              {isLunchBreakActive
                ? 'Öğle Arası (11:40-12:20) • Öğrenci İşleri Kapalı'
                : 'Normal Ders Akışı (09:00-18:10)'}
            </span>
            <button
              type="button"
              onClick={onToggleLunchBreakSimulation}
              className={`px-3 py-1.5 rounded-full text-[11px] font-black transition ${
                isLunchBreakActive
                  ? 'bg-[#7D71C4] text-white'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              {isLunchBreakActive
                ? '⏱️ Öğle Arası Aktif (Kapat)'
                : '⏱️ 11:40-12:20 Test Et'}
            </button>
          </div>

          {showModeSwitcher && (
            <div className="p-3 rounded-2xl bg-[#2B4166] space-y-2 border border-white/15">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {CAMPUS_STATUS_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeCampusMode(m.id)}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-extrabold transition ${
                      campusModeId === m.id
                        ? 'bg-[#7D71C4] text-white'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {m.badge}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* SIRADAKİ DERSİM & DEVAMSIZLIK ÖZET KARTI (5 cols) */}
        <section className="lg:col-span-5 glass-card rounded-[32px] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#36517D] text-[#E6E2FF] text-xs font-black">
                <BookOpenCheck className="w-3.5 h-3.5" />
                <span>Sıradaki Dersim</span>
              </span>
              <span className="text-xs font-extrabold text-[#5B6E8C]">
                {nextCourse?.day} • {nextCourse?.startTime} – {nextCourse?.endTime}
              </span>
            </div>

            {nextCourse && (
              <div className="space-y-1">
                <h3 className="text-base sm:text-lg font-black text-[#36517D] leading-snug">
                  {nextCourse.code} — {nextCourse.name}
                </h3>
                <p className="text-xs text-[#5B6E8C] font-semibold">
                  {nextCourse.instructor}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1.5">
                  <span className="px-2.5 py-1 rounded-xl bg-white border border-[#DCE5F5] text-xs font-extrabold text-[#36517D] inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#7D71C4]" />
                    {nextCourse.room}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-xl text-xs font-black border ${
                      nextCourseRemaining <= 1
                        ? 'bg-rose-500/15 text-rose-800 border-rose-500/30'
                        : 'bg-emerald-500/15 text-emerald-900 border-emerald-500/30'
                    }`}
                  >
                    Devamsızlık: {nextCourse.absencesUsed}/{nextCourse.absenceLimit} ({nextCourseRemaining} hak kaldı)
                  </span>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('calendar', 'schedule')}
            className="w-full py-2.5 px-4 rounded-2xl bg-[#36517D] hover:bg-[#7D71C4] text-white text-xs font-black flex items-center justify-center gap-1.5 transition"
          >
            <span>Haftalık Ders Programı & Devamsızlık Sayacı</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </section>
      </div>

      {/* 2. KİŞİSEL ANLIK DURUM SEÇİCİ (KVKK GİZLİ MOD DAHİL) */}
      <section className="glass-card rounded-[28px] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#5B6E8C]">
              Anlık Durumun
            </h3>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#36517D]/10 text-[#36517D] text-[10px] font-black">
              <Lock className="w-3 h-3 text-[#7D71C4]" />
              KVKK: İstediğinde Gizli Mod’a geçebilirsin
            </span>
          </div>
          <span className="text-xs font-black text-[#36517D]">
            {STATUS_OPTIONS.find((s) => s.id === currentUser.status)?.emoji}{' '}
            {currentUser.status}
          </span>
        </div>

        <div className="flex sm:grid sm:grid-cols-6 gap-2 overflow-x-auto pb-1 snap-x">
          {STATUS_OPTIONS.map((st) => {
            const active = currentUser.status === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onUpdateMyStatus(st.id)}
                className={`snap-start shrink-0 min-w-[92px] sm:min-w-0 py-2.5 px-2.5 rounded-2xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                  active
                    ? 'bg-[#36517D] text-white border-[#36517D] shadow-sm'
                    : 'bg-white text-[#36517D] border-[#DCE5F5] hover:border-[#7D71C4]'
                }`}
              >
                <span>{st.emoji}</span>
                <span className="truncate">{st.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. ÜÇLÜ HIZLI ÖZET KARTLARI: ÖĞRENCİ İŞLERİ • ARIZA/MERDİVEN • ACİL REVİR & GÜVENLİK */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Öğrenci İşleri & Ofis Saatleri Özeti */}
        <section className="glass-card rounded-[30px] p-5 flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#36517D]">
                <Briefcase className="w-4 h-4 text-[#7D71C4]" />
                Öğrenci İşleri & Ofisler
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-black text-white ${
                  isLunchBreakActive ? 'bg-rose-600' : 'bg-emerald-600'
                }`}
              >
                {isLunchBreakActive ? '⛔ Öğle Arası Kapalı' : '🟢 Açık'}
              </span>
            </div>
            <p className="text-xs text-[#5B6E8C] leading-relaxed font-medium">
              {isLunchBreakActive
                ? `${activeCampus.studentAffairsLocation} • 11:40 – 12:20 öğle arasında kapalıdır; hocalar ofislerinde bulunmaz.`
                : `${activeCampus.studentAffairsLocation} • ${STUDENT_AFFAIRS_INFO.workHours}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('calendar', 'office')}
            className="w-full py-2.5 px-3 rounded-2xl bg-white hover:bg-[#36517D] hover:text-white text-[#36517D] border border-[#DCE5F5] text-xs font-black flex items-center justify-center gap-1 transition"
          >
            <span>Öğrenci İşleri & Hoca Ofis Saatleri</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </section>

        {/* Kampüs Arıza & Yürüyen Merdiven Özeti (Hibrit Yapıcı Ton) */}
        <section
          className={`rounded-[30px] p-5 border flex flex-col justify-between gap-3 ${
            escalatorState.isWorking
              ? 'glass-card border-emerald-500/40'
              : 'bg-gradient-to-br from-[#7E72C4] to-[#6356AC] text-white border-amber-300/40'
          }`}
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                  escalatorState.isWorking
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#36517D] text-[#E6E2FF]'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                {escalatorState.isWorking
                  ? 'YÜRÜYEN MERDİVEN AKTİF ✅'
                  : 'BAKIM TALEBİ AKTİF 🛠️'}
              </span>
              <span className="text-[11px] font-extrabold opacity-90">
                {escalatorState.confirmCount} doğrulama
              </span>
            </div>
            <p className="text-xs font-black leading-relaxed">
              {escalatorState.isWorking
                ? escalatorState.workingHeadline
                : escalatorState.brokenHeadline}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onUpdateEscalator(!escalatorState.isWorking)}
              className="py-2 px-2.5 rounded-xl bg-[#36517D] text-white text-[11px] font-black transition"
            >
              {escalatorState.isWorking ? '🛠️ Arıza Bildir' : '✅ Çalışıyor İşaretle'}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('safety')}
              className="py-2 px-2.5 rounded-xl bg-white text-[#36517D] text-[11px] font-black transition"
            >
              Arıza Merkezi →
            </button>
          </div>
        </section>

        {/* Acil Revir & Bahçe Güvenliği Özeti */}
        <section className="rounded-[30px] p-5 bg-gradient-to-br from-[#E26B82] via-[#E87989] to-[#F08B74] text-white border border-rose-300/40 flex flex-col justify-between gap-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-rose-700 text-[10px] font-black uppercase">
                <HeartPulse className="w-3.5 h-3.5" />
                Sağlık & Güvenlik
              </span>
              <span className="text-[11px] font-extrabold text-white/95">
                {approvedActiveSafetyCount} Onaylı Uyarı
              </span>
            </div>
            <p className="text-xs font-bold text-white/95 leading-relaxed">
              Acil sağlık durumunda nöbetçi revir görevlisine tek tıkla ulaşın veya bahçe güvenliğine anonim bildirim iletin.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenInfirmaryModal}
              className="py-2 px-2.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 text-[11px] font-black transition"
            >
              🚨 Acil Revir Ara
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('safety')}
              className="py-2 px-2.5 rounded-xl bg-[#36517D] text-white text-[11px] font-black transition"
            >
              🛡️ Güvenlik Bildir
            </button>
          </div>
        </section>
      </div>

      {/* 4. GÜNLÜK KAMPÜS SERVİSLERİ: KÜTÜPHANE (4 ODA) + YEMEKHANE (300 TL) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 glass-card rounded-[32px] p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#36517D] text-[#DCE8FF] flex items-center justify-center shrink-0">
                  <Library className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm sm:text-base font-black text-[#36517D]">
                      ABÜ Kütüphane & 4 Özel Oda
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-black border ${occMeta.badgeClass}`}
                    >
                      %{occupancyPercent} • {occMeta.label}
                    </span>
                  </div>
                  <p className="text-xs text-[#5B6E8C] font-medium">
                    1. Kat (Zemin) • {libraryData.currentUsers} / {libraryData.totalCapacity} koltuk dolu
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('library')}
                className="text-xs font-black text-[#7D71C4] hover:underline inline-flex items-center gap-0.5"
              >
                <span>Kütüphane Sekmesi</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full h-3 rounded-full bg-[#36517D]/10 overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${occMeta.barClass} transition-all duration-500`}
                style={{ width: `${occupancyPercent}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {libraryData.studyRooms.map((room) => (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => onToggleStudyRoom(room.id)}
                  className={`p-3 rounded-2xl border text-left transition ${
                    room.isAvailable
                      ? 'bg-emerald-500/15 border-emerald-600/35'
                      : 'bg-rose-500/15 border-rose-600/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-black text-[#36517D]">
                      {room.name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black text-white ${
                        room.isAvailable ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}
                    >
                      {room.isAvailable ? 'Müsait' : 'Dolu'}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-[#5B6E8C] truncate">
                    {room.capacity}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 glass-card rounded-[32px] p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#7D71C4] text-white flex items-center justify-center shrink-0">
                  <Utensils className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-[#36517D]">
                    Günün Yemekhane Menüsü
                  </h3>
                  <p className="text-xs text-[#5B6E8C] font-medium">
                    0. Kat (-1. Kat) • {todayMenu.dateText} • {todayMenu.totalCalories} kcal
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#36517D] text-[#E6E2FF] text-xs font-black">
                300 TL
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {todayMenu.items.map((item) => (
                <div
                  key={item.category}
                  className="p-2.5 rounded-2xl glass-tile flex items-center gap-2 min-w-0"
                >
                  <span className="text-base">{item.icon}</span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-black text-[#36517D] truncate">
                      {item.name}
                    </p>
                    <p className="text-[10px] font-bold text-[#5B6E8C]">
                      {item.calories} kcal
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab('cafeteria')}
              className="py-2.5 px-3 rounded-2xl bg-white hover:bg-[#36517D] hover:text-white text-[#36517D] border border-[#DCE5F5] text-xs font-black transition"
            >
              Yemekhane Sekmesi
            </button>
            <button
              type="button"
              onClick={onOpenCafeteriaModal}
              className="py-2.5 px-3 rounded-2xl bg-[#36517D] hover:bg-[#7D71C4] text-white text-xs font-black inline-flex items-center justify-center gap-1 transition"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Kalori Detayı</span>
            </button>
          </div>
        </section>
      </div>

      {/* 5. BAHÇE FIRSATLARI KARUSELİ (COFFEE HUB & MİGROSJET — YEREL SPONSORLUK MODELİ) */}
      <section className="glass-card rounded-[32px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#36517D] text-[#E6E2FF] flex items-center justify-center shrink-0">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-[#36517D]">
                ABÜ Bahçe Fırsatları (Coffee Hub & MigrosJet)
              </h3>
              <p className="text-xs text-[#5B6E8C] font-medium">
                Kampüs içi anlaşmalı öğrenci indirimleri
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddDealForm((prev) => !prev)}
            className="px-3.5 py-2 rounded-full bg-[#7D71C4] hover:bg-[#675AB2] text-white text-xs font-black inline-flex items-center gap-1 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Fırsat Paylaş</span>
          </button>
        </div>

        {showAddDealForm && (
          <form
            onSubmit={handleCreateDeal}
            className="glass-tile p-4 rounded-3xl space-y-2.5 border border-[#7D71C4]/40"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={dealVendor}
                onChange={(e) => setDealVendor(e.target.value)}
                className="px-3 py-2 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
              >
                <option value="Coffee Hub">☕ Coffee Hub</option>
                <option value="MigrosJet">🛒 MigrosJet</option>
              </select>
              <input
                type="text"
                value={dealTag}
                onChange={(e) => setDealTag(e.target.value)}
                placeholder="Etiket (Örn: %50 İNDİRİM)"
                className="px-3 py-2 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
              />
              <input
                type="text"
                value={dealTitle}
                onChange={(e) => setDealTitle(e.target.value)}
                placeholder="Kampanya Başlığı..."
                className="px-3 py-2 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-semibold text-[#36517D]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddDealForm(false)}
                className="px-3 py-1.5 rounded-xl bg-[#F6F8FF] text-xs font-bold text-[#5B6E8C]"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[#36517D] text-white text-xs font-black"
              >
                Ekle
              </button>
            </div>
          </form>
        )}

        <div className="flex xl:grid xl:grid-cols-4 gap-3.5 overflow-x-auto pb-1.5 snap-x snap-mandatory">
          {gardenDeals.map((deal) => (
            <div
              key={deal.id}
              className="snap-start shrink-0 w-[78vw] sm:w-[290px] xl:w-auto glass-tile p-4 rounded-3xl flex flex-col justify-between space-y-2.5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full bg-gradient-to-r ${deal.vendorColor} text-white text-[10px] font-extrabold`}
                  >
                    {deal.vendorBadge}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#7D71C4]/20 text-[#55479C] text-[10px] font-black">
                    {deal.accentTag}
                  </span>
                </div>
                <h4 className="text-xs sm:text-sm font-black text-[#36517D] leading-snug">
                  {deal.title}
                </h4>
              </div>

              <div className="pt-2 border-t border-[#36517D]/10 flex items-center justify-between text-[11px] text-[#5B6E8C]">
                <span className="truncate font-semibold">⏰ {deal.validUntil}</span>
                <button
                  type="button"
                  onClick={() => onLikeGardenDeal(deal.id)}
                  className="px-2.5 py-1 rounded-full bg-[#F6F8FF] hover:bg-[#7D71C4] hover:text-white text-[#36517D] font-extrabold inline-flex items-center gap-1 transition"
                >
                  <ThumbsUp className="w-3 h-3" />
                  <span>{deal.likes}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. KOMPAKT KÜLTÜR SEÇKİSİ + ORTAK ÖĞRENCİ AĞI ÖZETLERİ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 glass-card rounded-[32px] p-5 space-y-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-black text-[#36517D] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#7D71C4]" />
              Ayın Kitabı & Ayın Filmi ({cultureData.monthTitle})
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('clubs_social', 'culture')}
              className="text-xs font-black text-[#7D71C4] hover:underline inline-flex items-center gap-0.5"
            >
              <span>Puan Ver & Yorumla</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl glass-tile space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-[#5B6E8C] flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-[#7D71C4]" /> Kitap
                </span>
                <span className="text-[11px] font-black text-[#7D71C4]">
                  ★ {bookAvg}
                </span>
              </div>
              <p className="text-xs font-black text-[#36517D] truncate">
                {cultureData.book.title}
              </p>
              <p className="text-[11px] text-[#5B6E8C] truncate">
                {cultureData.book.creator}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl glass-tile space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-[#5B6E8C] flex items-center gap-1">
                  <Film className="w-3.5 h-3.5 text-[#7D71C4]" /> Film
                </span>
                <span className="text-[11px] font-black text-[#7D71C4]">
                  ★ {movieAvg}
                </span>
              </div>
              <p className="text-xs font-black text-[#36517D] truncate">
                {cultureData.movie.title}
              </p>
              <p className="text-[11px] text-[#5B6E8C] truncate">
                {cultureData.movie.creator}
              </p>
            </div>
          </div>
        </section>

        <section className="lg:col-span-6 glass-card rounded-[32px] p-5 space-y-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-black text-[#36517D] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#7D71C4]" />
              ABÜ Ortak Ağı ({allStudentsWithCurrent.length} Öğrenci)
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('clubs_social', 'network')}
              className="text-xs font-black text-[#7D71C4] hover:underline inline-flex items-center gap-0.5"
            >
              <span>Tüm Ağ & Blog</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {allStudentsWithCurrent.slice(0, 5).map((stu) => {
              const st =
                STATUS_OPTIONS.find((s) => s.id === stu.status) ||
                STATUS_OPTIONS[0];
              return (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() => onOpenNetworkModal(stu)}
                  className="shrink-0 p-2.5 pr-3.5 rounded-2xl glass-tile hover:border-[#7D71C4] transition flex items-center gap-2.5 text-left"
                >
                  <div
                    className={`w-9 h-9 rounded-xl bg-gradient-to-br ${
                      stu.avatarBg || 'from-[#436294] to-[#7D74C4]'
                    } text-white font-black text-xs flex items-center justify-center shrink-0`}
                  >
                    {stu.initials}
                  </div>
                  <div>
                    <p className="text-xs font-black text-[#36517D] leading-tight">
                      {stu.name.split(' ')[0]}
                    </p>
                    <p className="text-[10px] font-bold text-[#5B6E8C]">
                      {st.emoji} {stu.status}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
