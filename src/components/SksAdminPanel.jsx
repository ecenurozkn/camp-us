import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Building2,
  Users,
  Wrench,
  TrendingUp,
  Award,
  Clock,
  Library,
  Coffee,
  Eye,
  ArrowLeftRight,
  LogOut,
  GraduationCap,
  RefreshCw,
  Globe,
} from 'lucide-react';
import { CAMPUS_STATUS_MODES, AVAILABLE_TITLE_BADGES } from '../data/mockCampusData';

export default function SksAdminPanel({
  safetyReports,
  proposals,
  students,
  libraryData,
  gardenDeals,
  campusModeId,
  escalatorState,
  professors = [],
  abuSyncState,
  onSyncFromAbu,
  onUpdateProfessorOfficeHours,
  onAdminUpdateStudentBadges,
  onApproveSafetyReport,
  onResolveSafetyReport,
  onApproveProposal,
  onChangeCampusMode,
  onUpdateEscalator,
  onSwitchToStudentRole,
  onAdminLogout,
}) {
  const [selectedStudentEmail, setSelectedStudentEmail] = useState(
    students[0]?.email || ''
  );
  const selectedStudent =
    students.find((s) => s.email === selectedStudentEmail) || students[0];
  const [badgeNotice, setBadgeNotice] = useState('');

  const handleToggleStudentBadge = (badgeLabel) => {
    if (!selectedStudent || !onAdminUpdateStudentBadges) return;
    const curr = selectedStudent.titleBadges || [];
    const next = curr.includes(badgeLabel)
      ? curr.filter((b) => b !== badgeLabel)
      : curr.length < 4
      ? [...curr, badgeLabel]
      : curr;
    onAdminUpdateStudentBadges(selectedStudent.email, next);
    setBadgeNotice(`${selectedStudent.name} için görev rozetleri güncellendi.`);
    setTimeout(() => setBadgeNotice(''), 3000);
  };
  const [selectedProfId, setSelectedProfId] = useState(professors[0]?.id || '');
  const selectedProf =
    professors.find((p) => p.id === selectedProfId) || professors[0];
  const [editDays, setEditDays] = useState(selectedProf?.officeDays || 'Salı & Perşembe');
  const [editHours, setEditHours] = useState(
    selectedProf?.officeHours || '13:30 - 15:30 (11:40–12:20 hariç)'
  );
  const [editRoom, setEditRoom] = useState(
    selectedProf?.officeRoom || 'ABÜ Maltepe Kampüsü'
  );
  const [savedProfMsg, setSavedProfMsg] = useState('');

  useEffect(() => {
    if (selectedProf) {
      setEditDays(selectedProf.officeDays || 'Randevu ile');
      setEditHours(
        selectedProf.officeHours ||
          selectedProf.officeTime ||
          'E-posta ile Randevu (11:40–12:20 hariç)'
      );
      setEditRoom(selectedProf.officeRoom || selectedProf.officeLocation || '');
    }
  }, [selectedProf?.id, selectedProf?.officeDays, selectedProf?.officeHours, selectedProf?.officeRoom]);

  const handleSelectProf = (profId) => {
    setSelectedProfId(profId);
    const p = professors.find((x) => x.id === profId);
    if (p) {
      setEditDays(p.officeDays || 'Salı & Perşembe');
      setEditHours(p.officeHours || p.officeTime || '');
      setEditRoom(p.officeRoom || p.officeLocation || '');
    }
    setSavedProfMsg('');
  };

  const handleSaveOfficeHours = (e) => {
    e.preventDefault();
    if (!selectedProf || !onUpdateProfessorOfficeHours) return;
    onUpdateProfessorOfficeHours(selectedProf.id, {
      officeDays: editDays.trim() || 'Randevu ile',
      officeHours: editHours.trim() || 'E-posta ile Randevu (11:40–12:20 hariç)',
      officeTime: editHours.trim() || 'E-posta ile Randevu (11:40–12:20 hariç)',
      officeRoom: editRoom.trim() || selectedProf.officeRoom,
      officeLocation: editRoom.trim() || selectedProf.officeLocation,
    });
    setSavedProfMsg(`${selectedProf.name} için ofis saatleri öğrenci ekranında güncellendi!`);
    setTimeout(() => setSavedProfMsg(''), 4000);
  };
  const pendingApprovalCount = safetyReports.filter(
    (r) => !r.isApprovedForStudents && !r.isResolved
  ).length;
  const resolvedCount = safetyReports.filter((r) => r.isResolved).length;
  const occupancyPercent = Math.round(
    (libraryData.currentUsers / libraryData.totalCapacity) * 100
  );
  const totalDealLikes = gardenDeals.reduce((sum, d) => sum + d.likes, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* TOP SKS EXECUTIVE HEADER */}
      <section className="glass-petrol rounded-[32px] p-5 sm:p-7 text-white space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-[#7D71C4] text-white text-xs font-black uppercase tracking-wide">
                👔 YÖNETİM / SKS CANLI OPERASYON PANELİ
              </span>
              <span className="px-3 py-1 rounded-full bg-white/15 text-[#DCE8FF] text-xs font-bold">
                Öğrenci Görünümü ile Anlık Senkronize
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black">
              Ankara Bilim Üniversitesi — Kampüs Yönetim & Analitik Merkezi
            </h2>
            <p className="text-xs sm:text-sm text-white/85">
              Burada yaptığınız her onay, arıza çözümü veya okul durumu güncellemesi anında tüm öğrencilerin Camp’Us ekranına yansır.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start md:self-center">
            <button
              type="button"
              onClick={onSwitchToStudentRole}
              className="px-4 py-3 rounded-full bg-white hover:bg-[#7D71C4] text-[#36517D] hover:text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 shadow-lg transition"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>Öğrenci Görünümüne Dön</span>
            </button>
            <button
              type="button"
              onClick={onAdminLogout}
              className="px-4 py-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-lg transition"
              title="Yönetim oturumunu kapat ve şifre kilidini etkinleştir"
            >
              <LogOut className="w-4 h-4" />
              <span>Yönetim Çıkış</span>
            </button>
          </div>
        </div>

        {/* 4 EXECUTIVE KPI CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-1">
            <div className="flex items-center justify-between text-[#DCE8FF]">
              <span className="text-[11px] font-extrabold uppercase">
                Aktif Öğrenci Ağı
              </span>
              <Users className="w-4 h-4 text-[#7D71C4]" />
            </div>
            <p className="text-2xl font-black text-white">
              {students.length * 184}{' '}
              <span className="text-xs font-bold text-emerald-300">+18%</span>
            </p>
            <p className="text-[11px] text-[#DCE8FF]">
              Doğrulanmış @ankarabilim.edu.tr
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-1">
            <div className="flex items-center justify-between text-[#DCE8FF]">
              <span className="text-[11px] font-extrabold uppercase">
                Arıza & Güvenlik SLA
              </span>
              <Clock className="w-4 h-4 text-[#7D71C4]" />
            </div>
            <p className="text-2xl font-black text-white">
              {resolvedCount} / {safetyReports.length}{' '}
              <span className="text-xs font-bold text-amber-300">Çözüldü</span>
            </p>
            <p className="text-[11px] text-[#DCE8FF]">
              Ort. müdahale süresi: 24 dk
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-1">
            <div className="flex items-center justify-between text-[#DCE8FF]">
              <span className="text-[11px] font-extrabold uppercase">
                Kütüphane & Yemekhane
              </span>
              <Library className="w-4 h-4 text-[#7D71C4]" />
            </div>
            <p className="text-2xl font-black text-white">%{occupancyPercent}</p>
            <p className="text-[11px] text-[#DCE8FF]">
              Anlık doluluk • 480 günlük yemekhane kullanımı
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-1">
            <div className="flex items-center justify-between text-[#DCE8FF]">
              <span className="text-[11px] font-extrabold uppercase">
                Bahçe Sponsor Etkileşimi
              </span>
              <Coffee className="w-4 h-4 text-[#7D71C4]" />
            </div>
            <p className="text-2xl font-black text-white">
              {totalDealLikes * 5}{' '}
              <span className="text-xs font-bold text-emerald-300">Tıklama</span>
            </p>
            <p className="text-[11px] text-[#DCE8FF]">
              Coffee Hub & MigrosJet Gelir Modeli
            </p>
          </div>
        </div>
      </section>

      {/* LIVE ACTION 1: SAFETY & TECHNICAL TICKET APPROVAL / RESOLUTION */}
      <section className="glass-card rounded-[32px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#36517D] text-[#E6E2FF] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#36517D]">
                1. Arıza & Bahçe Güvenlik İhbarları (Yetkili Kimlik Görünümü)
              </h3>
              <p className="text-xs text-[#5B6E8C] font-medium">
                Öğrencilere anonim görünen bildirimlerin gerçek gönderici kimliğini sadece SKS/Güvenlik görür ve onaylar
              </p>
            </div>
          </div>
          {pendingApprovalCount > 0 && (
            <span className="px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-xs font-black">
              {pendingApprovalCount} Onay Bekleyen İhbar
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {safetyReports.map((rep) => (
            <div
              key={rep.id}
              className={`p-4 sm:p-5 rounded-3xl border space-y-3 flex flex-col justify-between ${
                rep.isResolved
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : !rep.isApprovedForStudents
                  ? 'bg-amber-500/15 border-amber-500/45'
                  : 'bg-white border-[#36517D]/15'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        rep.ticketType === 'technical'
                          ? 'bg-[#36517D] text-[#E6E2FF]'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {rep.ticketType === 'technical'
                        ? '🛠️ TEKNİK ARIZA'
                        : '🛡️ GÜVENLİK'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#36517D]/10 text-[#36517D] text-[10px] font-black">
                      📍 {rep.location}
                    </span>
                  </div>
                  <span className="text-[11px] font-extrabold text-[#5B6E8C]">
                    Durum:{' '}
                    {rep.workflowStatus === 'resolved'
                      ? '✅ Çözüldü'
                      : rep.workflowStatus === 'reviewing'
                      ? '🔎 İnceleniyor'
                      : '📥 Alındı'}
                  </span>
                </div>

                <h4 className="text-sm font-black text-[#36517D]">
                  {rep.category}
                </h4>
                <p className="text-xs text-[#2C4369] leading-relaxed">
                  {rep.description}
                </p>

                {/* SKS-ONLY REPORTER IDENTITY BOX */}
                <div className="p-2.5 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-[11px] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-[#36517D] inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-[#7D71C4]" />
                    <span>Yetkili Görünümü — Gönderen: {rep.reportedBy}</span>
                  </span>
                  <span className="text-[#5B6E8C] font-semibold">
                    {rep.reporterRole} • {rep.time}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#36517D]/10">
                {!rep.isApprovedForStudents && !rep.isResolved && (
                  <button
                    type="button"
                    onClick={() => onApproveSafetyReport(rep.id)}
                    className="flex-1 py-2.5 px-3 rounded-2xl bg-[#7D71C4] hover:bg-[#675AB2] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 shadow-sm transition"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Onayla & Öğrencilere Yayınla</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onResolveSafetyReport(rep.id)}
                  className={`flex-1 py-2.5 px-3 rounded-2xl text-xs font-black inline-flex items-center justify-center gap-1.5 transition ${
                    rep.isResolved
                      ? 'bg-emerald-700 text-white'
                      : 'bg-[#36517D] hover:bg-emerald-700 text-white shadow-sm'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {rep.isResolved
                      ? 'Çözüldü (Tekrar Aç)'
                      : 'Çözüldü İşaretle ✅'}
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* LIVE ACTIONS 2 & 3: CLUB PROPOSALS APPROVAL + CAMPUS STATUS / ESCALATOR CONTROL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Club Proposals Approval (7 cols) */}
        <section className="lg:col-span-7 glass-card rounded-[32px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#7D71C4] text-white flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#36517D]">
                2. Öğrenci Topluluğu Etkinlik Önerileri Onay Masası
              </h3>
              <p className="text-xs text-[#5B6E8C] font-medium">
                En çok oy alan öğrenci fikirlerini tek tıkla onaylayıp kulüp takvimine ekleyin
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {proposals.map((prop) => {
              const isApproved = prop.status.includes('Onaylandı');
              return (
                <div
                  key={prop.id}
                  className="p-4 rounded-3xl glass-tile flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#36517D] text-white text-[10px] font-black">
                        👍 {prop.votes} Öğrenci Oyu
                      </span>
                      <span className="text-[11px] font-bold text-[#7D71C4]">
                        {prop.clubName}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-[#36517D]">
                      {prop.title}
                    </h4>
                    <p className="text-xs text-[#5B6E8C]">
                      Öneren: {prop.proposedBy} • Durum:{' '}
                      <strong className="text-[#36517D]">{prop.status}</strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isApproved}
                    onClick={() => onApproveProposal(prop.id)}
                    className={`px-4 py-2.5 rounded-2xl text-xs font-black shrink-0 inline-flex items-center gap-1.5 transition ${
                      isApproved
                        ? 'bg-emerald-600/20 text-emerald-900 border border-emerald-600/30 cursor-default'
                        : 'bg-[#36517D] hover:bg-[#7D71C4] text-white shadow-sm'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {isApproved ? 'Onaylandı & Takvimde' : 'Onayla & Takvime Al'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Campus Mode & Escalator Live Switch (5 cols) */}
        <section className="lg:col-span-5 glass-card rounded-[32px] p-5 sm:p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#36517D] text-[#DCE8FF] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-[#7D71C4]" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#36517D]">
                  3. Kampüs Durumu & Teknik Kontrol
                </h3>
                <p className="text-xs text-[#5B6E8C] font-medium">
                  Okul açık/tatil modunu ve Maltepe (0-1-2. Kat) yürüyen merdiven durumunu yönetin
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-black uppercase tracking-wider text-[#5B6E8C]">
                Anlık Kampüs Durumu (Tüm Öğrencilere Yansır):
              </p>
              <div className="grid grid-cols-2 gap-2">
                {CAMPUS_STATUS_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeCampusMode(m.id)}
                    className={`p-3 rounded-2xl text-xs font-black text-left border transition ${
                      campusModeId === m.id
                        ? 'bg-[#36517D] text-white border-[#36517D] shadow-md'
                        : 'bg-white text-[#36517D] border-[#DCE5F5] hover:border-[#7D71C4]'
                    }`}
                  >
                    {m.badge}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-3xl glass-tile space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#36517D] flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-[#7D71C4]" />
                  <span>Maltepe Yürüyen Merdiven (0-1-2. Kat)</span>
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black text-white ${
                    escalatorState.isWorking ? 'bg-emerald-600' : 'bg-[#7D71C4]'
                  }`}
                >
                  {escalatorState.isWorking ? 'Aktif ✅' : 'Bakımda 🛠️'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateEscalator(false)}
                  className={`py-2 px-3 rounded-xl text-xs font-black transition ${
                    !escalatorState.isWorking
                      ? 'bg-[#7D71C4] text-white'
                      : 'bg-[#F6F8FF] text-[#36517D] border border-[#DCE5F5]'
                  }`}
                >
                  🛠️ Bakıma Al
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateEscalator(true)}
                  className={`py-2 px-3 rounded-xl text-xs font-black transition ${
                    escalatorState.isWorking
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#F6F8FF] text-[#36517D] border border-[#DCE5F5]'
                  }`}
                >
                  ✅ Bakım Tamamlandı
                </button>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#36517D] text-[#DCE8FF] text-xs flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#E6E2FF] shrink-0" />
            <span>
              <strong className="text-white">Sunum Notu:</strong> Yapılan değişiklikler yerel belleğe kaydedilir ve Öğrenci görünümünde anında doğrulanabilir.
            </span>
          </div>
        </section>
      </div>

      {/* LIVE ACTION 4: REAL ABÜ FACULTY OFFICE HOURS EDITOR + ANKARABILIM.EDU.TR SYNC HEALTH */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 glass-card rounded-[32px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#7D71C4] text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#36517D]">
                4. Akademik Kadro Ofis Saati Yönetimi (Hibrit SKS Editörü)
              </h3>
              <p className="text-xs text-[#5B6E8C] font-medium">
                ankarabilim.edu.tr’den alınan gerçek ABÜ hocalarına haftalık ofis saati ve oda bilgisi tanımlayın
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveOfficeHours} className="space-y-3">
            <div>
              <label className="block text-xs font-black text-[#36517D] mb-1">
                Öğretim Üyesi Seçin ({professors.length} Gerçek ABÜ Kadrosu):
              </label>
              <select
                value={selectedProf?.id || ''}
                onChange={(e) => handleSelectProf(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
              >
                {professors.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.department}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-black text-[#5B6E8C] mb-1">
                  Ofis Günleri
                </label>
                <input
                  type="text"
                  value={editDays}
                  onChange={(e) => setEditDays(e.target.value)}
                  placeholder="Örn: Salı & Perşembe"
                  className="w-full px-3 py-2 rounded-2xl bg-white border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-black text-[#5B6E8C] mb-1">
                  Görüşme Saatleri
                </label>
                <input
                  type="text"
                  value={editHours}
                  onChange={(e) => setEditHours(e.target.value)}
                  placeholder="Örn: 13:30 - 15:30"
                  className="w-full px-3 py-2 rounded-2xl bg-white border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-black text-[#5B6E8C] mb-1">
                  Oda / Kat
                </label>
                <input
                  type="text"
                  value={editRoom}
                  onChange={(e) => setEditRoom(e.target.value)}
                  placeholder="Örn: Maltepe • 1. Kat (Zemin) veya 2. Kat (C Girişi)"
                  className="w-full px-3 py-2 rounded-2xl bg-white border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
                />
              </div>
            </div>

            {savedProfMsg && (
              <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-950 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{savedProfMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-[#36517D] hover:bg-[#7D71C4] text-white text-xs font-black transition shadow-sm"
            >
              Ofis Saatini Kaydet & Öğrenci Ekranına Yansıt
            </button>
          </form>
        </section>

        <section className="lg:col-span-5 glass-card rounded-[32px] p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#36517D] text-[#E6E2FF] flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-[#36517D]">
                    ankarabilim.edu.tr Veri Adaptörü
                  </h3>
                  <p className="text-xs text-[#5B6E8C] font-medium">
                    30 dk Vercel önbelleği • Resmi API/RSS geçişine hazır
                  </p>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-black text-white ${
                  abuSyncState?.mode === 'live' ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
              >
                {abuSyncState?.mode === 'live' ? 'CANLI' : 'YEDEK'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'announcements', label: 'Resmi Duyurular' },
                { key: 'calendar', label: 'Akademik Takvim' },
                { key: 'erasmus', label: 'Erasmus+ İlanları' },
                { key: 'faculty', label: 'Akademik Kadro' },
              ].map((src) => {
                const status = abuSyncState?.sources?.[src.key] || 'verified';
                const ok = status === 'live' || status === 'verified';
                return (
                  <div
                    key={src.key}
                    className="p-3 rounded-2xl glass-tile flex items-center justify-between gap-2 text-xs font-bold text-[#36517D]"
                  >
                    <span className="truncate">{src.label}</span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        ok
                          ? 'bg-emerald-500/15 text-emerald-900'
                          : 'bg-amber-500/15 text-amber-900'
                      }`}
                    >
                      {status === 'live'
                        ? 'Canlı'
                        : status === 'verified'
                        ? 'Doğrulandı'
                        : 'Yedek'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onSyncFromAbu}
            disabled={Boolean(abuSyncState?.loading)}
            className="w-full py-3 px-4 rounded-2xl bg-[#7D71C4] hover:bg-[#675AB2] text-white text-xs font-black inline-flex items-center justify-center gap-2 transition shadow-sm"
          >
            <RefreshCw
              className={`w-4 h-4 ${abuSyncState?.loading ? 'animate-spin' : ''}`}
            />
            <span>
              {abuSyncState?.loading
                ? 'ankarabilim.edu.tr Eşitleniyor...'
                : 'Resmi Siteden Şimdi Eşitle (/api/abu-sync)'}
            </span>
          </button>
        </section>
      </div>

      {/* LIVE ACTION 5: VERIFIED STUDENT TITLE BADGE AUTHORIZATION */}
      <section className="glass-card rounded-[32px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#36517D] text-[#E6E2FF] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#36517D]">
                5. Öğrenci Görev Rozeti (Title Badge) Yetkilendirme
              </h3>
              <p className="text-xs text-[#5B6E8C] font-medium">
                Öğrenciler kendi kendine başkan rozeti atayamaz; kulüp görevlisi yetkileri yalnızca SKS / Yönetici Modu ile verilir
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 space-y-2">
            <label className="block text-xs font-black text-[#36517D]">
              Öğrenci Seçin ({students.length} Kayıtlı ABÜ Öğrencisi):
            </label>
            <select
              value={selectedStudent?.email || ''}
              onChange={(e) => setSelectedStudentEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
            >
              {students.map((s) => (
                <option key={s.email} value={s.email}>
                  {s.name} ({s.department})
                </option>
              ))}
            </select>
            {selectedStudent && (
              <p className="text-[11px] text-[#5B6E8C] font-medium">
                Aktif Rozetler:{' '}
                <strong className="text-[#36517D]">
                  {selectedStudent.titleBadges?.length
                    ? selectedStudent.titleBadges.join(', ')
                    : 'Henüz rozet atanmamış'}
                </strong>
              </p>
            )}
          </div>

          <div className="lg:col-span-7 space-y-2.5">
            <p className="text-xs font-black text-[#36517D]">
              Doğrulanmış Görev Rozetlerini Ata / Kaldır (En fazla 4):
            </p>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_TITLE_BADGES.map((b) => {
                const active = (selectedStudent?.titleBadges || []).includes(b.label);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleToggleStudentBadge(b.label)}
                    className={`px-3 py-1.5 rounded-full text-xs font-black border transition ${
                      active
                        ? 'bg-[#7D71C4] text-white border-[#7D71C4] shadow-sm'
                        : 'bg-white text-[#36517D] border-[#DCE5F5] hover:border-[#7D71C4]'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {b.label}
                  </button>
                );
              })}
            </div>
            {badgeNotice && (
              <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{badgeNotice}</span>
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
