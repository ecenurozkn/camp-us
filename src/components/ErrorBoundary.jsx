import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Error captured cleanly so the app never renders a blank white screen
  }

  handleRecover = () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('campus_abu_'))
        .forEach((k) => localStorage.removeItem(k));
    } catch {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="glass-card max-w-md w-full rounded-[32px] p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-black text-[#36517D]">
              Beklenmeyen Bir Hata Oluştu
            </h1>
            <p className="text-xs text-[#5B6E8C] leading-relaxed">
              Tarayıcı önbelleğindeki veya yerel verideki bir tutarsızlık nedeniyle ekran yüklenemedi. Verileri güvenle sıfırlayıp devam edebilirsiniz.
            </p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="w-full py-3 px-4 rounded-2xl bg-[#36517D] hover:bg-[#7D71C4] text-white text-xs font-black inline-flex items-center justify-center gap-2 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Verileri Temizle & Yeniden Başlat</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
