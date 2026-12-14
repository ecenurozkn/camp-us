import React, { useState } from 'react';
import {
  X,
  Lock,
  User,
  KeyRound,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { verifyAdminCredentials } from '../utils/adminAuth';

export default function SksAdminLoginModal({ isOpen, onClose, onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim() || !password) {
      setErrorMsg('Lütfen kullanıcı adı ve şifre alanlarını doldurun.');
      return;
    }

    if (!verifyAdminCredentials(username, password)) {
      setErrorMsg(
        'Kullanıcı adı veya şifre hatalı. Lütfen yetkili ABÜ Yönetim bilgilerinizi kontrol edin.'
      );
      return;
    }

    setUsername('');
    setPassword('');
    setShowPassword(false);
    setErrorMsg('');
    onSuccess();
  };

  const handleClose = () => {
    setErrorMsg('');
    setPassword('');
    setShowPassword(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#36517D]/80 p-4">
      <div className="glass-card w-full max-w-md rounded-[32px] border border-white overflow-hidden shadow-2xl">
        {/* Crisp Petrol Header */}
        <div className="bg-[#36517D] px-6 py-5 text-white flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#7D71C4] text-white flex items-center justify-center shrink-0 shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#DCE8FF] text-[10px] font-black uppercase tracking-wider">
                ABÜ Yetkili Erişim
              </span>
              <h2 className="text-base sm:text-lg font-black mt-1">
                SKS / Yönetim Paneli Girişi
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs text-[#5B6E8C] font-medium leading-relaxed">
            Kampüs güvenlik ihbarları (KVKK yetkili kimlik görünümü), teknik arıza
            çözümleri ve kulüp etkinlik onayları için yönetim hesabınızla giriş
            yapın.
          </p>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="sks-admin-username"
                className="block text-xs font-black text-[#36517D] mb-1.5"
              >
                Kullanıcı Adı
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#5B6E8C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="sks-admin-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Yönetici kullanıcı adınız"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#DCE5F5] text-xs sm:text-sm font-bold text-[#36517D] focus:outline-none focus:border-[#7D71C4]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="sks-admin-password"
                className="block text-xs font-black text-[#36517D] mb-1.5"
              >
                Şifre
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#5B6E8C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="sks-admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Yönetici şifreniz"
                  className="w-full pl-10 pr-11 py-3 rounded-2xl bg-white border border-[#DCE5F5] text-xs sm:text-sm font-bold text-[#36517D] focus:outline-none focus:border-[#7D71C4]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B6E8C] hover:text-[#36517D] p-1"
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-900 text-xs font-bold flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-3 rounded-2xl bg-white border border-[#DCE5F5] text-[#5B6E8C] text-xs font-extrabold hover:bg-slate-50 transition"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 rounded-2xl bg-[#36517D] hover:bg-[#7D71C4] text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 shadow-md transition"
            >
              <Lock className="w-4 h-4" />
              <span>Yönetim Paneline Giriş Yap</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
