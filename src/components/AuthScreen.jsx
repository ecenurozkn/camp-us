import React, { useState, useEffect, useRef } from 'react';
import {
  GraduationCap,
  Mail,
  User,
  BookOpen,
  Sparkles,
  AlertCircle,
  Users,
  ShieldCheck,
  ArrowRight,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  ArrowLeft,
  Clock,
  Lock,
  Copy,
} from 'lucide-react';
import {
  STATUS_OPTIONS,
  INITIAL_STUDENTS,
} from '../data/mockCampusData';
import { validateAbuEmail, sanitizeText } from '../utils/security';
import {
  createOtpChallenge,
  verifyOtpChallenge,
  OTP_TTL_SECONDS,
} from '../utils/otpSimulator';

export default function AuthScreen({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Yönetim Bilişim Sistemleri (MIS)');
  const [grade, setGrade] = useState('3. Sınıf');
  const [initialStatus, setInitialStatus] = useState('Okulda');
  const [error, setError] = useState('');

  // Step 1 ('credentials') -> Step 2 ('otp')
  const [authStep, setAuthStep] = useState('credentials');
  const [otpChallenge, setOtpChallenge] = useState(null);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [showWebmailToast, setShowWebmailToast] = useState(false);

  const otpRefs = useRef([]);

  useEffect(() => {
    if (authStep !== 'otp' || secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [authStep, secondsLeft]);

  const issueNewOtp = (targetEmail) => {
    const challenge = createOtpChallenge(targetEmail);
    setOtpChallenge(challenge);
    setOtpDigits(['', '', '', '', '', '']);
    setSecondsLeft(OTP_TTL_SECONDS);
    setError('');
    setShowWebmailToast(true);
    setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 80);
  };

  const handleRequestOtp = (e) => {
    e.preventDefault();
    setError('');

    const cleanName = sanitizeText(name, 80);
    if (!cleanName || cleanName.length < 3) {
      setError('Lütfen adınızı ve soyadınızı eksiksiz girin.');
      return;
    }

    if (!validateAbuEmail(email)) {
      setError(
        'Giriş başarısız! Sadece geçerli Ankara Bilim Üniversitesi (@ogrenci.ankarabilim.edu.tr veya @ankarabilim.edu.tr) e-posta adresleri kabul edilmektedir.'
      );
      return;
    }

    setAuthStep('otp');
    issueNewOtp(email.trim().toLowerCase());
  };

  const handleOtpDigitChange = (idx, rawVal) => {
    const digitsOnly = rawVal.replace(/\D/g, '');
    if (error) setError('');

    // Handle paste of full 6-digit code
    if (digitsOnly.length > 1) {
      const next = ['', '', '', '', '', ''];
      digitsOnly
        .slice(0, 6)
        .split('')
        .forEach((d, i) => {
          next[i] = d;
        });
      setOtpDigits(next);
      otpRefs.current[Math.min(5, digitsOnly.length - 1)]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[idx] = digitsOnly;
    setOtpDigits(next);
    if (digitsOnly && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const handleAutofillCode = () => {
    if (!otpChallenge || otpChallenge.invalidated) return;
    setOtpDigits(otpChallenge.code.split(''));
    setError('');
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const entered = otpDigits.join('');
    const result = verifyOtpChallenge(otpChallenge, entered);
    setOtpChallenge(result.nextChallenge);

    if (!result.ok) {
      setError(result.message);
      if (result.reason === 'max_attempts' || result.reason === 'expired') {
        setShowWebmailToast(false);
      }
      return;
    }

    const cleanName = sanitizeText(name, 80);
    const cleanDept =
      sanitizeText(department, 80) || 'Yönetim Bilişim Sistemleri (MIS)';
    const parts = cleanName.split(' ').filter(Boolean);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : cleanName.slice(0, 2).toUpperCase();

    onLogin({
      id: `stu-custom-${Date.now()}`,
      name: cleanName,
      email: email.trim().toLowerCase(),
      department: cleanDept,
      grade,
      status: initialStatus,
      titleBadges: [], // Verified title badges are assigned only via SKS / Yönetici Modu
      avatarBg: 'from-[#436294] to-[#7D74C4]',
      initials,
      bio: `${cleanDept} öğrencisi • Ankara Bilim Üniversitesi Camp’Us ortak ağı üyesi.`,
      locationNote: 'Maltepe Kampüsü (Demirtepe)',
      updatedAt: 'Şimdi',
      otpVerified: true,
    });
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen pt-safe flex flex-col items-center justify-center px-4 py-8 relative">
      {/* SIMULATED ABÜ WEBMAIL NOTIFICATION TOAST */}
      {authStep === 'otp' &&
        showWebmailToast &&
        otpChallenge &&
        !otpChallenge.invalidated &&
        secondsLeft > 0 && (
          <div className="w-full max-w-md mb-4 glass-card rounded-3xl p-4 border-2 border-[#7D71C4] shadow-xl animate-bounce-once">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#36517D] text-[#E6E2FF] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-black text-[#7D71C4] uppercase">
                      📩 ABÜ Webmail Bildirimi (Simüle)
                    </span>
                    <span className="text-[10px] font-bold text-[#5B6E8C]">
                      • Şimdi
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#36517D]">
                    <span className="font-black">{otpChallenge.email}</span> için tek
                    kullanımlık doğrulama kodunuz:
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="px-3 py-1 rounded-xl bg-[#36517D] text-white font-mono text-base font-black tracking-[0.25em]">
                      {otpChallenge.code}
                    </span>
                    <button
                      type="button"
                      onClick={handleAutofillCode}
                      className="px-3 py-1.5 rounded-xl bg-[#7D71C4] hover:bg-[#675AB2] text-white text-[11px] font-black inline-flex items-center gap-1 transition"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Kodu Doldur</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left Hero Column (Airy Pastel Sky & Lavender Branding) */}
        <div className="lg:col-span-5 text-[#233554] space-y-5 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#DCE5F5] text-xs font-bold text-[#36517D] shadow-sm">
            <Sparkles className="w-4 h-4 text-[#7D71C4]" />
            <span>Ankara Bilim Üniversitesi • Resmi Kampüs PWA</span>
          </div>

          <div className="flex flex-col lg:flex-row items-center gap-4">
            <img
              src="./icon-512.png?v=3"
              alt="Camp’Us ABÜ Logo"
              className="w-24 h-24 rounded-[28px] shadow-lg border-2 border-white"
            />
            <div>
              <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-[#233554]">
                Camp<span className="text-[#7D71C4]">’</span>
                <span className="text-[#436294]">Us</span>{' '}
                <span className="text-xl sm:text-2xl font-extrabold px-2.5 py-1 rounded-2xl bg-[#7D71C4] text-white align-middle">
                  ABÜ
                </span>
              </h1>
              <p className="text-sm text-[#5B6E8C] mt-1.5 font-semibold">
                Ankara Bilim Üniversitesi Kampüs Yaşamı & Sosyal İletişim Platformu
              </p>
            </div>
          </div>

          <p className="text-sm text-[#36517D] leading-relaxed max-w-md mx-auto lg:mx-0 font-medium">
            <span className="font-bold text-[#7D71C4]">@ogrenci.ankarabilim.edu.tr</span>{' '}
            uzantılı e-postan ve 6 haneli tek kullanımlık doğrulama koduyla güvenle giriş yap; Maltepe Kampüsü ve Kızılay Hazırlık Binası ortak ağına katıl!
          </p>

          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="glass-card p-3.5 rounded-3xl">
              <p className="text-xs font-extrabold text-[#7D71C4]">
                🔐 6 Haneli E-posta OTP
              </p>
              <p className="text-[11px] text-[#5B6E8C] mt-0.5 font-medium">
                Sadece doğrulanmış ABÜ öğrencileri için 120 saniyelik güvenli giriş kodu.
              </p>
            </div>
            <div className="glass-card p-3.5 rounded-3xl">
              <p className="text-xs font-extrabold text-[#36517D]">
                🏅 SKS Onaylı Görev Rozetleri
              </p>
              <p className="text-[11px] text-[#5B6E8C] mt-0.5 font-medium">
                Kulüp başkanlığı ve temsilci rozetleri yalnızca SKS / Yönetici Modu ile doğrulanır.
              </p>
            </div>
          </div>
        </div>

        {/* Right Login / OTP Card */}
        <div className="lg:col-span-7 glass-card rounded-[32px] p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-[#36517D]/10 pb-3.5">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#36517D]">
                {authStep === 'otp'
                  ? '6 Haneli ABÜ E-posta Doğrulama (OTP)'
                  : 'ABÜ Öğrenci Girişi (.edu.tr + OTP)'}
              </h2>
              <p className="text-xs text-[#5B6E8C] font-medium">
                {authStep === 'otp'
                  ? `${email.trim().toLowerCase()} adresine gönderilen 6 haneli kodu girin`
                  : '@ogrenci.ankarabilim.edu.tr veya @ankarabilim.edu.tr hesabınızla katılın'}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#36517D] text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E6E2FF]" />
              {authStep === 'otp' ? 'Adım 2/2 • OTP' : 'Adım 1/2 • ABÜ'}
            </span>
          </div>

          {authStep === 'credentials' ? (
            <form onSubmit={handleRequestOtp} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#36517D] mb-1">
                    Ad Soyad
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#5B6E8C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Örn: Ece Nur Özkan"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-white border border-[#DCE5F5] text-sm font-medium text-[#36517D] focus:outline-none focus:ring-2 focus:ring-[#7D71C4]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#36517D] mb-1">
                    ABÜ E-posta Adresi
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#5B6E8C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ad.soyad@ogrenci.ankarabilim.edu.tr"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-white border border-[#DCE5F5] text-sm font-medium text-[#36517D] focus:outline-none focus:ring-2 focus:ring-[#7D71C4]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#36517D] mb-1">
                    Bölüm
                  </label>
                  <div className="relative">
                    <BookOpen className="w-4 h-4 text-[#5B6E8C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={80}
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-white border border-[#DCE5F5] text-sm font-medium text-[#36517D] focus:outline-none focus:ring-2 focus:ring-[#7D71C4]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#36517D] mb-1">
                    Sınıf
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#DCE5F5] text-sm font-semibold text-[#36517D]"
                  >
                    <option>Hazırlık (Kızılay)</option>
                    <option>1. Sınıf</option>
                    <option>2. Sınıf</option>
                    <option>3. Sınıf</option>
                    <option>4. Sınıf</option>
                    <option>Yüksek Lisans</option>
                  </select>
                </div>
              </div>

              {/* Initial Status */}
              <div>
                <label className="block text-xs font-bold text-[#36517D] mb-1.5">
                  Anlık Kampüs Durumun (KVKK Gizli Mod Dahil):
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {STATUS_OPTIONS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setInitialStatus(st.id)}
                      className={`flex flex-col items-center justify-center py-2 px-1 rounded-2xl border text-[11px] font-bold transition ${
                        initialStatus === st.id
                          ? 'bg-[#36517D] text-white border-[#36517D] shadow-md'
                          : 'bg-white text-[#36517D] border-[#DCE5F5] hover:border-[#7D71C4]'
                      }`}
                    >
                      <span className="text-base leading-none mb-1">{st.emoji}</span>
                      <span className="truncate w-full text-center">{st.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-2.5 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-[11px] text-[#5B6E8C] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#7D71C4] shrink-0" />
                <span>
                  Topluluk başkanlığı ve görev rozetleri güvenlik gereği yalnızca{' '}
                  <strong className="text-[#36517D]">SKS / Yönetici Modu</strong> tarafından doğrulanarak atanır.
                </span>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-900 text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-2xl bg-[#7D71C4] hover:bg-[#675AB2] text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition"
              >
                <KeyRound className="w-4 h-4" />
                <span>6 Haneli Doğrulama Kodu (OTP) Gönder</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setAuthStep('credentials');
                  setError('');
                  setShowWebmailToast(false);
                }}
                className="text-xs font-black text-[#36517D] hover:text-[#7D71C4] inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>E-posta Bilgilerini Değiştir</span>
              </button>

              {/* 6-Digit OTP Input Boxes */}
              <div className="p-5 rounded-3xl glass-tile space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-black text-[#36517D]">
                    6 Haneli Doğrulama Kodunu Girin:
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-black inline-flex items-center gap-1 ${
                      secondsLeft > 0 && !otpChallenge?.invalidated
                        ? 'bg-[#36517D] text-[#E6E2FF]'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {otpChallenge?.invalidated
                        ? 'Kod İptal Edildi'
                        : secondsLeft > 0
                        ? `Kalan Süre: ${formatTimer(secondsLeft)}`
                        : 'Süre Doldu'}
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-6 gap-2 sm:gap-3">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      disabled={secondsLeft === 0 || otpChallenge?.invalidated}
                      onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      aria-label={`Doğrulama kodu ${idx + 1}. hane`}
                      className="w-full h-12 sm:h-14 text-center text-lg sm:text-xl font-black font-mono rounded-2xl bg-white border-2 border-[#DCE5F5] text-[#36517D] focus:outline-none focus:border-[#7D71C4] disabled:opacity-50"
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                  <span className="text-[#5B6E8C] font-semibold">
                    Kalan deneme hakkı:{' '}
                    <strong className="text-[#36517D]">
                      {Math.max(0, 3 - (otpChallenge?.attempts || 0))} / 3
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => issueNewOtp(email.trim().toLowerCase())}
                    className="text-xs font-black text-[#7D71C4] hover:underline inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Yeni Kod Gönder</span>
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-900 text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={secondsLeft === 0 || otpChallenge?.invalidated}
                className="w-full py-3.5 px-4 rounded-2xl bg-[#36517D] hover:bg-[#7D71C4] disabled:opacity-50 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Kodu Doğrula ve Camp’Us ABÜ’ye Gir</span>
              </button>
            </form>
          )}

          {/* Quick Demo ABÜ Accounts */}
          <div className="pt-3 border-t border-[#36517D]/10 space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5B6E8C] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#7D71C4]" />
              <span>Sunum İçin Tek Tıkla Doğrulanmış ABÜ Demo Profilleri:</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {INITIAL_STUDENTS.slice(0, 4).map((stu) => (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() => onLogin(stu)}
                  className="flex items-center gap-2.5 p-2.5 rounded-2xl glass-tile hover:bg-white text-left transition group"
                >
                  <div
                    className={`w-9 h-9 rounded-2xl bg-gradient-to-br ${stu.avatarBg} text-white font-bold text-xs flex items-center justify-center shrink-0`}
                  >
                    {stu.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black text-[#36517D] truncate group-hover:text-[#7D71C4]">
                      {stu.name}
                    </p>
                    <p className="text-[10px] font-bold text-[#7D71C4] truncate">
                      {stu.titleBadges?.[0] || stu.department}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
