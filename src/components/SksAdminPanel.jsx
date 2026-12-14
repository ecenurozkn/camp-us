import React from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Building2,
  Users,
  Wrench,
  TrendingUp,
  Award,
  Clock,
  Sparkles,
  Library,
  Coffee,
  Eye,
  ArrowLeftRight,
  LogOut,
} from 'lucide-react';
import { CAMPUS_STATUS_MODES } from '../data/mockCampusData';

export default function SksAdminPanel({
  safetyReports,
  proposals,
  students,
  libraryData,
  gardenDeals,
  campusModeId,
  escalatorState,
  onApproveSafetyReport,
  onResolveSafetyReport,
  onApproveProposal,
  onChangeCampusMode,
  onUpdateEscalator,
  onSwitchToStudentRole,
  onAdminLogout,
}) {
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
              <span className="px-3 py-1 rounded-full bg-[#FF8A3D] text-white text-xs font-black uppercase tracking-wide">
                👔 YÖNETİM / SKS CANLI OPERASYON PANELİ
              </span>
              <span className="px-3 py-1 rounded-full bg-white/15 text-[#A9C6C1] text-xs font-bold">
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
              className="px-4 py-3 rounded-full bg-white hover:bg-[#FF8A3D] text-[#142E2C] hover:text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 shadow-lg transition"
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
            <div className="flex items-center justify-between text-[#A9C6C1]">
              <span className="text-[11px] font-extrabold uppercase">
                Aktif Öğrenci Ağı
              </span>
              <Users className="w-4 h-4 text-[#FF8A3D]" />
            </div>
            <p className="text-2xl font-black text-white">
              {students.length * 184}{' '}
              <span className="text-xs font-bold text-emerald-300">+18%</span>
            </p>
            <p className="text-[11px] text-[#A9C6C1]">
              Doğrulanmış @ankarabilim.edu.tr
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-1">
            <div className="flex items-center justify-between text-[#A9C6C1]">
              <span className="text-[11px] font-extrabold uppercase">
                Arıza & Güvenlik SLA
              </span>
              <Clock className="w-4 h-4 text-[#FF8A3D]" />
            </div>
            <p className="text-2xl font-black text-white">
              {resolvedCount} / {safetyReports.length}{' '}
              <span className="text-xs font-bold text-amber-300">Çözüldü</span>
            </p>
            <p className="text-[11px] text-[#A9C6C1]">
              Ort. müdahale süresi: 24 dk
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-1">
            <div className="flex items-center justify-between text-[#A9C6C1]">
              <span className="text-[11px] font-extrabold uppercase">
                Kütüphane & Yemekhane
              </span>
              <Library className="w-4 h-4 text-[#FF8A3D]" />
            </div>
            <p className="text-2xl font-black text-white">%{occupancyPercent}</p>
            <p className="text-[11px] text-[#A9C6C1]">
              Anlık doluluk • 480 günlük yemekhane kullanımı
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/10 border border-white/15 space-y-1">
            <div className="flex items-center justify-between text-[#A9C6C1]">
              <span className="text-[11px] font-extrabold uppercase">
                Bahçe Sponsor Etkileşimi
              </span>
              <Coffee className="w-4 h-4 text-[#FF8A3D]" />
            </div>
            <p className="text-2xl font-black text-white">
              {totalDealLikes * 5}{' '}
              <span className="text-xs font-bold text-emerald-300">Tıklama</span>
            </p>
            <p className="text-[11px] text-[#A9C6C1]">
              Coffee Hub & MigrosJet Gelir Modeli
            </p>
          </div>
        </div>
      </section>

      {/* LIVE ACTION 1: SAFETY & TECHNICAL TICKET APPROVAL / RESOLUTION */}
      <section className="glass-card rounded-[32px] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#142E2C] text-[#FF8A3D] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#142E2C]">
                1. Arıza & Bahçe Güvenlik İhbarları (Yetkili Kimlik Görünümü)
              </h3>
              <p className="text-xs text-[#3A5A58] font-medium">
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
                  : 'bg-white border-[#142E2C]/15'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        rep.ticketType === 'technical'
                          ? 'bg-[#142E2C] text-[#FF8A3D]'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {rep.ticketType === 'technical'
                        ? '🛠️ TEKNİK ARIZA'
                        : '🛡️ GÜVENLİK'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#142E2C]/10 text-[#142E2C] text-[10px] font-black">
                      📍 {rep.location}
                    </span>
                  </div>
                  <span className="text-[11px] font-extrabold text-[#3A5A58]">
                    Durum:{' '}
                    {rep.workflowStatus === 'resolved'
                      ? '✅ Çözüldü'
                      : rep.workflowStatus === 'reviewing'
                      ? '🔎 İnceleniyor'
                      : '📥 Alındı'}
                  </span>
                </div>

                <h4 className="text-sm font-black text-[#142E2C]">
                  {rep.category}
                </h4>
                <p className="text-xs text-[#1D3534] leading-relaxed">
                  {rep.description}
                </p>

                {/* SKS-ONLY REPORTER IDENTITY BOX */}
                <div className="p-2.5 rounded-2xl bg-[#F6FAF9] border border-[#DCEAE7] text-[11px] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-[#142E2C] inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-[#FF8A3D]" />
                    <span>Yetkili Görünümü — Gönderen: {rep.reportedBy}</span>
                  </span>
                  <span className="text-[#3A5A58] font-semibold">
                    {rep.reporterRole} • {rep.time}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#142E2C]/10">
                {!rep.isApprovedForStudents && !rep.isResolved && (
                  <button
                    type="button"
                    onClick={() => onApproveSafetyReport(rep.id)}
                    className="flex-1 py-2.5 px-3 rounded-2xl bg-[#FF8A3D] hover:bg-[#E66B1F] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 shadow-sm transition"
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
                      : 'bg-[#142E2C] hover:bg-emerald-700 text-white shadow-sm'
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
            <div className="w-11 h-11 rounded-2xl bg-[#FF8A3D] text-white flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#142E2C]">
                2. Öğrenci Topluluğu Etkinlik Önerileri Onay Masası
              </h3>
              <p className="text-xs text-[#3A5A58] font-medium">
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
                      <span className="px-2.5 py-0.5 rounded-full bg-[#142E2C] text-white text-[10px] font-black">
                        👍 {prop.votes} Öğrenci Oyu
                      </span>
                      <span className="text-[11px] font-bold text-[#FF8A3D]">
                        {prop.clubName}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-[#142E2C]">
                      {prop.title}
                    </h4>
                    <p className="text-xs text-[#3A5A58]">
                      Öneren: {prop.proposedBy} • Durum:{' '}
                      <strong className="text-[#142E2C]">{prop.status}</strong>
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isApproved}
                    onClick={() => onApproveProposal(prop.id)}
                    className={`px-4 py-2.5 rounded-2xl text-xs font-black shrink-0 inline-flex items-center gap-1.5 transition ${
                      isApproved
                        ? 'bg-emerald-600/20 text-emerald-900 border border-emerald-600/30 cursor-default'
                        : 'bg-[#142E2C] hover:bg-[#FF8A3D] text-white shadow-sm'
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
              <div className="w-11 h-11 rounded-2xl bg-[#142E2C] text-[#A9C6C1] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-[#FF8A3D]" />
              </div>
              <div>
                <h3 className="text-base font-black text-[#142E2C]">
                  3. Kampüs Durumu & Teknik Kontrol
                </h3>
                <p className="text-xs text-[#3A5A58] font-medium">
                  Okul açık/tatil modunu ve A-Blok yürüyen merdiven durumunu yönetin
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-black uppercase tracking-wider text-[#3A5A58]">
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
                        ? 'bg-[#142E2C] text-white border-[#142E2C] shadow-md'
                        : 'bg-white text-[#142E2C] border-[#DCEAE7] hover:border-[#FF8A3D]'
                    }`}
                  >
                    {m.badge}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-3xl glass-tile space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#142E2C] flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-[#FF8A3D]" />
                  <span>A-Blok Yürüyen Merdiven Durumu</span>
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black text-white ${
                    escalatorState.isWorking ? 'bg-emerald-600' : 'bg-[#FF8A3D]'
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
                      ? 'bg-[#FF8A3D] text-white'
                      : 'bg-[#F6FAF9] text-[#142E2C] border border-[#DCEAE7]'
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
                      : 'bg-[#F6FAF9] text-[#142E2C] border border-[#DCEAE7]'
                  }`}
                >
                  ✅ Bakım Tamamlandı
                </button>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#142E2C] text-[#A9C6C1] text-xs flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#FF8A3D] shrink-0" />
            <span>
              <strong className="text-white">Sunum Notu:</strong> Yapılan değişiklikler yerel belleğe kaydedilir ve Öğrenci görünümünde anında doğrulanabilir.
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
