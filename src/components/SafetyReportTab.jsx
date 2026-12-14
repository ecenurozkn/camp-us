import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Wrench,
  MapPin,
  CheckCircle2,
  Send,
  PhoneCall,
  Eye,
  ShieldCheck,
  Lock,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { ABU_CAMPUSES } from '../data/mockCampusData';
import { sanitizeText } from '../utils/security';

const WORKFLOW_STEPS = [
  { id: 'received', label: '1. Alındı' },
  { id: 'reviewing', label: '2. İnceleniyor' },
  { id: 'resolved', label: '3. Çözüldü' },
];

export default function SafetyReportTab({
  activeCampusId = 'maltepe',
  isAdminMode = false,
  safetyReports,
  currentUser,
  escalatorState,
  onAddSafetyReport,
  onConfirmSafetyReport,
  onApproveSafetyReport,
  onResolveSafetyReport,
  onSwitchToAdminRole,
}) {
  const activeCampus = ABU_CAMPUSES[activeCampusId] || ABU_CAMPUSES.maltepe;
  const locationOptions = activeCampus.safetyLocations;
  const [ticketType, setTicketType] = useState('safety'); // 'safety' | 'technical'
  const [location, setLocation] = useState(locationOptions[0]);
  const [category, setCategory] = useState(
    'Bahçe Güvenliği • Dışarıdan Gelen Kişi Bildirimi'
  );
  const [urgency, setUrgency] = useState('Yüksek Aciliyet 🚨');
  const [description, setDescription] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all' | 'safety' | 'technical'
  const [submittedBanner, setSubmittedBanner] = useState('');

  useEffect(() => {
    setLocation(locationOptions[0]);
  }, [activeCampusId]);

  const handleSelectTicketType = (type) => {
    setTicketType(type);
    if (type === 'technical') {
      setLocation(
        activeCampusId === 'maltepe'
          ? 'Yürüyen Merdivenler (0-1-2. Kat • A/B Tarafı)'
          : locationOptions[1] || locationOptions[0]
      );
      setCategory('Teknik Arıza • Yürüyen Merdiven Bakım Talebi');
      setUrgency('Orta Dikkat ⚠️');
    } else {
      setLocation(locationOptions[0]);
      setCategory('Bahçe Güvenliği • Dışarıdan Gelen Kişi Bildirimi');
      setUrgency('Yüksek Aciliyet 🚨');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanDesc = sanitizeText(description, 400);
    if (!cleanDesc) return;

    const urgencyColor = urgency.includes('Yüksek')
      ? 'bg-rose-600 text-white'
      : urgency.includes('Orta')
      ? 'bg-amber-500 text-slate-950'
      : 'bg-[#36517D] text-white';

    onAddSafetyReport({
      id: `${ticketType}-${Date.now()}`,
      campusId: activeCampusId,
      ticketType,
      location,
      category,
      urgency,
      urgencyColor,
      description: cleanDesc,
      reportedBy: currentUser.name,
      reporterEmail: currentUser.email,
      reporterRole:
        currentUser.titleBadges?.[0] || `${currentUser.department} Öğrencisi`,
      isAnonymousToStudents: true,
      time: 'Şimdi',
      confirmedCount: 1,
      workflowStatus: 'received',
      isApprovedForStudents: ticketType === 'technical',
      assignedUnit:
        ticketType === 'technical'
          ? 'Yapı İşleri & Teknik Bakım'
          : 'ABÜ Kampüs Güvenlik Birimi',
      status:
        ticketType === 'technical'
          ? 'Alındı • Teknik Bakım Kuyruğunda'
          : 'Alındı • SKS / Güvenlik Onayı Bekliyor',
      isResolved: false,
    });

    setDescription('');
    setSubmittedBanner(
      ticketType === 'safety'
        ? `Güvenlik bildiriminiz (${location}) KVKK kapsamında anonim olarak ABÜ Güvenlik Birimine iletildi. Güvenlik onayı sonrası tüm öğrencilere “Güvenlik Onaylı” rozetiyle yayınlanacaktır.`
        : `Teknik arıza kaydınız (${location}) Yapı İşleri ekibine “Alındı” durumunda iletildi!`
    );
    setTimeout(() => setSubmittedBanner(''), 6000);
  };

  // In Student view: show approved reports + own reports; in Admin Mode: show ALL reports
  const visibleReports = safetyReports.filter((rep) => {
    const matchesFilter = filterType === 'all' || rep.ticketType === filterType;
    const isMine =
      rep.reporterEmail === currentUser.email ||
      rep.reportedBy === currentUser.name;
    const allowedInView = isAdminMode || rep.isApprovedForStudents || isMine;
    return matchesFilter && allowedInView;
  });

  const getStepIndex = (wf) => {
    if (wf === 'resolved') return 2;
    if (wf === 'reviewing') return 1;
    return 0;
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Top Info Banner: Constructive Hybrid Flow + Quick SKS Demo Tip */}
      <div className="glass-card rounded-[30px] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 border border-[#36517D]/15">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#36517D] text-[#E6E2FF] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black text-[#36517D]">
              ABÜ Yapıcı Kampüs Arıza & Güvenlik Takip Merkezi (KVKK Uyumlu)
            </h2>
            <p className="text-xs text-[#5B6E8C] font-medium mt-0.5">
              Tüm bildirimler <strong>Alındı → İnceleniyor → Çözüldü</strong> akışıyla takip edilir. Güvenlik ihbarlarında kimliğiniz diğer öğrencilere <strong>anonim</strong> kalır; yalnızca SKS / Güvenlik yetkilileri görür.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSwitchToAdminRole}
          className="px-4 py-2 rounded-full bg-[#36517D] hover:bg-[#7D71C4] text-white text-xs font-black inline-flex items-center gap-1.5 shrink-0 self-start md:self-center transition shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#7D71C4]" />
          <span>SKS Panelinde Canlı Onayla</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Report Creation Form (Safety OR Technical Issue) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-petrol rounded-[32px] p-5 sm:p-6 text-white space-y-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                  ticketType === 'safety'
                    ? 'bg-rose-500/25 border-rose-400/40 text-rose-200'
                    : 'bg-amber-500/25 border-amber-400/40 text-amber-200'
                }`}
              >
                {ticketType === 'safety' ? (
                  <ShieldAlert className="w-6 h-6" />
                ) : (
                  <Wrench className="w-6 h-6" />
                )}
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#7D71C4] text-white text-[10px] font-black uppercase">
                  Yeni Bildirim / Talep Oluştur
                </span>
                <h3 className="text-base sm:text-lg font-black mt-1">
                  {ticketType === 'safety'
                    ? 'Bahçe Güvenlik Bildirimi'
                    : 'Kampüs Teknik Arıza Talebi'}
                </h3>
              </div>
            </div>

            {/* Ticket Type Toggle */}
            <div className="grid grid-cols-2 gap-2 bg-[#2B4166] p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => handleSelectTicketType('safety')}
                className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition ${
                  ticketType === 'safety'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-[#DCE8FF] hover:text-white'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Bahçe Güvenliği</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectTicketType('technical')}
                className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition ${
                  ticketType === 'technical'
                    ? 'bg-[#7D71C4] text-white shadow-sm'
                    : 'text-[#DCE8FF] hover:text-white'
                }`}
              >
                <Wrench className="w-4 h-4" />
                <span>Teknik Arıza</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Location Selector */}
              <div>
                <label className="block text-xs font-extrabold text-[#DCE8FF] mb-1.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#E6E2FF]" />
                  <span>1. Konum Seçin ({activeCampus.shortName}):</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {locationOptions.map((loc) => {
                    const active = location === loc;
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setLocation(loc)}
                        className={`py-2 px-2.5 rounded-2xl text-[11px] font-extrabold text-left border transition truncate ${
                          active
                            ? 'bg-[#7D71C4] text-white border-[#7D71C4] shadow-md'
                            : 'bg-white/10 text-white/90 border-white/15 hover:bg-white/20'
                        }`}
                      >
                        📍 {loc}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-extrabold text-[#DCE8FF] mb-1">
                  2. Bildirim Kategorisi:
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#2B4166] border border-white/20 text-xs font-bold text-white focus:outline-none focus:border-[#7D71C4]"
                >
                  {ticketType === 'safety' ? (
                    <>
                      <option>Bahçe Güvenliği • Dışarıdan Gelen Kişi Bildirimi</option>
                      <option>Bahçe Güvenliği • Yan Giriş Kontrol Talebi</option>
                      <option>Bahçe Güvenliği • İzinsiz Satış / Broşür</option>
                      <option>Bahçe Güvenliği • Acil Devriye Talebi</option>
                    </>
                  ) : (
                    <>
                      <option>Teknik Arıza • Yürüyen Merdiven Bakım Talebi</option>
                      <option>Teknik Arıza • Amfi Projektör / Ekran Arızası</option>
                      <option>Teknik Arıza • Derslik Priz / Aydınlatma</option>
                      <option>Teknik Arıza • Klima / Isıtma / Asansör</option>
                    </>
                  )}
                </select>
              </div>

              {/* Urgency */}
              <div>
                <label className="block text-xs font-extrabold text-[#DCE8FF] mb-1.5">
                  3. Öncelik Seviyesi:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    {
                      id: 'Yüksek Aciliyet 🚨',
                      activeClass: 'bg-rose-600 text-white border-rose-500',
                    },
                    {
                      id: 'Orta Dikkat ⚠️',
                      activeClass: 'bg-amber-500 text-slate-950 border-amber-400',
                    },
                    {
                      id: 'Bilgilendirme ℹ️',
                      activeClass: 'bg-teal-600 text-white border-teal-400',
                    },
                  ].map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setUrgency(u.id)}
                      className={`py-2 px-2 rounded-2xl text-[11px] font-black border transition ${
                        urgency === u.id
                          ? `${u.activeClass} shadow-md`
                          : 'bg-white/10 text-white/85 border-white/15 hover:bg-white/20'
                      }`}
                    >
                      {u.id}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-extrabold text-[#DCE8FF] mb-1">
                  4. Kısa Açıklama:
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    ticketType === 'safety'
                      ? 'Örn: A/B Girişi önündeki bahçe masalarında dışarıdan gelen bir kişi öğrencileri rahatsız ediyor, güvenlik devriyesi yönlendirilebilir mi?'
                      : 'Örn: Maltepe 1. kat yürüyen merdiven durdu veya 2. Kat (C Girişi) Derslik 204 projektörü çalışmıyor.'
                  }
                  className="w-full p-3.5 rounded-2xl bg-[#2B4166] border border-white/20 text-xs text-white placeholder:text-white/50 focus:outline-none focus:border-[#7D71C4]"
                />
              </div>

              <div className="p-2.5 rounded-2xl bg-white/10 border border-white/15 text-[11px] text-[#DCE8FF] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#7D71C4] shrink-0" />
                <span>
                  KVKK Koruması: Adınız diğer öğrencilere{' '}
                  <strong className="text-white">gizli (anonim)</strong> tutulur; sadece yetkili ABÜ birimi görebilir.
                </span>
              </div>

              {submittedBanner && (
                <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{submittedBanner}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#E26B82] to-[#F08B74] hover:from-[#D15971] hover:to-[#DF7862] text-white font-black text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition"
              >
                <Send className="w-4 h-4" />
                <span>
                  {ticketType === 'safety'
                    ? 'Anonim Olarak ABÜ Güvenliğine İlet'
                    : 'Yapı İşleri Teknik Ekibine Kayıt Aç'}
                </span>
              </button>
            </form>

            {/* Security Hotline */}
            <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-[#DCE8FF]">
              <span className="flex items-center gap-1.5 font-bold">
                <PhoneCall className="w-4 h-4 text-[#7D71C4]" />
                ABÜ Güvenlik & Danışma:
              </span>
              <span className="font-black text-white bg-white/15 px-3 py-1 rounded-full">
                0312 920 11 99 (Dahili: 1199)
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Live Trackable Ticket Feed */}
        <div className="lg:col-span-7 space-y-4">
          <div className="glass-card rounded-[32px] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#36517D]">
                  Canlı Kampüs Bildirim & Çözüm Akışı ({visibleReports.length})
                </h3>
                <p className="text-xs text-[#5B6E8C] font-medium">
                  Güvenlik onaylı uyarılar ve teknik bakım taleplerinin anlık durumu
                </p>
              </div>

              <div className="flex items-center gap-1 bg-[#36517D]/10 p-1 rounded-2xl">
                {[
                  { id: 'all', label: 'Tümü' },
                  { id: 'safety', label: '🛡️ Güvenlik' },
                  { id: 'technical', label: '🛠️ Teknik' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterType(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
                      filterType === f.id
                        ? 'bg-[#36517D] text-white shadow-sm'
                        : 'text-[#36517D] hover:bg-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Escalator Live Status Pill */}
            <div
              className={`p-4 rounded-3xl border flex flex-wrap items-center justify-between gap-3 ${
                escalatorState.isWorking
                  ? 'bg-emerald-500/15 border-emerald-600/35'
                  : 'bg-amber-500/15 border-amber-500/40'
              }`}
            >
              <div>
                <p className="text-xs font-black text-[#36517D]">
                  {escalatorState.isWorking
                    ? '✅ Maltepe Yürüyen Merdivenler (0-1-2. Kat • A/B Tarafı) Aktif Çalışıyor'
                    : '🛠️ Maltepe Yürüyen Merdivenler (0-1-2. Kat • A/B Tarafı) Bakımda'}
                </p>
                <p className="text-[11px] text-[#5B6E8C] font-semibold mt-0.5">
                  {escalatorState.note}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#36517D] text-white text-[11px] font-black">
                {escalatorState.assignedTeam}
              </span>
            </div>

            {/* Tickets List */}
            <div className="space-y-3.5">
              {visibleReports.map((rep) => {
                const stepIdx = getStepIndex(rep.workflowStatus);
                return (
                  <div
                    key={rep.id}
                    className={`p-4 sm:p-5 rounded-3xl border transition space-y-3 ${
                      rep.isResolved
                        ? 'bg-emerald-500/10 border-emerald-500/30'
                        : rep.isApprovedForStudents
                        ? 'bg-white border-[#36517D]/15 shadow-sm'
                        : 'bg-amber-500/10 border-amber-500/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-black ${
                            rep.isResolved
                              ? 'bg-emerald-700 text-white'
                              : rep.urgencyColor
                          }`}
                        >
                          {rep.isResolved ? '✅ Çözüldü' : rep.urgency}
                        </span>

                        {rep.isApprovedForStudents ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-black inline-flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>
                              {rep.ticketType === 'safety'
                                ? 'Güvenlik Onaylı'
                                : 'Kayıt Onaylı'}
                            </span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 text-[11px] font-black inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>SKS Onayı Bekliyor (Sadece Siz Görüyorsunuz)</span>
                          </span>
                        )}

                        <span className="px-2.5 py-1 rounded-full bg-[#36517D] text-white text-[11px] font-extrabold">
                          📍 {rep.location}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#5B6E8C]">
                        {rep.time}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-black text-[#36517D]">
                        {rep.category}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#2C4369] leading-relaxed mt-1">
                        {rep.description}
                      </p>
                    </div>

                    {/* 3-Step Visual Workflow Tracker: Alındı → İnceleniyor → Çözüldü */}
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {WORKFLOW_STEPS.map((st, idx) => {
                        const completed = idx <= stepIdx;
                        return (
                          <div
                            key={st.id}
                            className={`py-1.5 px-2.5 rounded-xl text-center text-[11px] font-black border ${
                              completed
                                ? idx === 2
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-[#36517D] text-white border-[#36517D]'
                                : 'bg-[#F6F8FF] text-[#5B6E8C] border-[#DCE5F5]'
                            }`}
                          >
                            {st.label}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#36517D]/10 text-xs">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-[#5B6E8C] inline-flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5 text-[#36517D]" />
                          <span>
                            Bildiren: Anonim ABÜ Öğrencisi (KVKK Korumalı)
                          </span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#36517D]/10 text-[#36517D] text-[10px] font-black">
                          🏢 {rep.assignedUnit}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {isAdminMode && !rep.isApprovedForStudents && !rep.isResolved && onApproveSafetyReport && (
                          <button
                            type="button"
                            onClick={() => onApproveSafetyReport(rep.id)}
                            className="px-3 py-1.5 rounded-full bg-[#7D71C4] hover:bg-[#675AB2] text-white text-[11px] font-black inline-flex items-center gap-1 transition"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Onayla & Yayınla</span>
                          </button>
                        )}
                        {isAdminMode && onResolveSafetyReport && (
                          <button
                            type="button"
                            onClick={() => onResolveSafetyReport(rep.id)}
                            className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black inline-flex items-center gap-1 transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{rep.isResolved ? 'Tekrar Aç' : 'Çözüldü'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onConfirmSafetyReport(rep.id)}
                          className="px-3 py-1.5 rounded-full bg-[#36517D]/10 hover:bg-[#36517D] hover:text-white text-[#36517D] text-[11px] font-extrabold inline-flex items-center gap-1 transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Ben de Doğruluyorum ({rep.confirmedCount})</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
