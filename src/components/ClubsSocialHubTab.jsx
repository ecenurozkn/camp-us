import React, { useState, useEffect } from 'react';
import {
  Users,
  MessageSquareHeart,
  Sparkles,
  BookOpen,
  Film,
  Star,
  MessageSquarePlus,
  Calendar,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import ClubsTab from './ClubsTab';
import SocialFeedTab from './SocialFeedTab';
import { STATUS_OPTIONS } from '../data/mockCampusData';

export default function ClubsSocialHubTab({
  initialSubTab = 'clubs',
  clubs,
  proposals,
  currentUser,
  onUpvoteProposal,
  onAddProposal,
  onAddClubEvent,
  onAddAnnouncement,
  onAddGardenDeal,
  feedPosts,
  onAddPost,
  onToggleLike,
  onAddComment,
  cultureData,
  onAddCultureReview,
  students,
  onOpenNetworkModal,
}) {
  const [subTab, setSubTab] = useState(initialSubTab);

  // Inline Book & Movie state
  const [selectedCultureType, setSelectedCultureType] = useState('book');
  const [cultureRating, setCultureRating] = useState(5);
  const [cultureHoverRating, setCultureHoverRating] = useState(0);
  const [cultureComment, setCultureComment] = useState('');
  const [cultureSubmittedMsg, setCultureSubmittedMsg] = useState('');

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const calcAvg = (reviews) => {
    if (!reviews || !reviews.length) return '5.0';
    return (
      reviews.reduce((acc, r) => acc + Number(r.rating || 5), 0) / reviews.length
    ).toFixed(1);
  };

  const activeCultureItem =
    selectedCultureType === 'book' ? cultureData.book : cultureData.movie;
  const bookAvg = calcAvg(cultureData.book.reviews);
  const movieAvg = calcAvg(cultureData.movie.reviews);
  const activeCultureAvg = calcAvg(activeCultureItem.reviews);

  const allStudentsWithCurrent = [
    currentUser,
    ...students.filter((s) => s.email !== currentUser.email),
  ];

  const handleCultureSubmit = (e) => {
    e.preventDefault();
    if (!cultureComment.trim()) return;
    onAddCultureReview(selectedCultureType, {
      id: `rev-${Date.now()}`,
      studentName: currentUser.name,
      department: currentUser.department,
      rating: cultureRating,
      comment: cultureComment.trim(),
      date: 'Şimdi',
    });
    setCultureComment('');
    setCultureRating(5);
    setCultureSubmittedMsg(
      selectedCultureType === 'book'
        ? 'Ayın Kitabı için puan ve yorumunuz eklendi!'
        : 'Ayın Filmi için puan ve yorumunuz eklendi!'
    );
    setTimeout(() => setCultureSubmittedMsg(''), 3500);
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Sub-navigation Pill Header */}
      <div className="glass-card rounded-[28px] p-3 flex items-center gap-1.5 overflow-x-auto">
        {[
          { id: 'clubs', label: '🏛️ Topluluklar & Etkinlikler', icon: Users },
          { id: 'feed', label: '💬 Sosyal Akış (Blog)', icon: MessageSquareHeart },
          { id: 'culture', label: '📖 Ayın Kitabı & Filmi', icon: Sparkles },
          { id: 'network', label: '👥 ABÜ Ortak Ağı', icon: Users },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSubTab(item.id)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black whitespace-nowrap transition ${
              subTab === item.id
                ? 'bg-[#142E2C] text-white shadow-sm'
                : 'text-[#142E2C] hover:bg-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 1. CLUBS */}
      {subTab === 'clubs' && (
        <ClubsTab
          clubs={clubs}
          proposals={proposals}
          currentUser={currentUser}
          onUpvoteProposal={onUpvoteProposal}
          onAddProposal={onAddProposal}
          onAddClubEvent={onAddClubEvent}
          onAddAnnouncement={onAddAnnouncement}
          onAddGardenDeal={onAddGardenDeal}
        />
      )}

      {/* 2. SOCIAL FEED (BLOG) */}
      {subTab === 'feed' && (
        <SocialFeedTab
          posts={feedPosts}
          currentUser={currentUser}
          onAddPost={onAddPost}
          onToggleLike={onToggleLike}
          onAddComment={onAddComment}
          onOpenNetworkModal={onOpenNetworkModal}
        />
      )}

      {/* 3. INLINE BOOK & MOVIE OF THE MONTH */}
      {subTab === 'culture' && (
        <section className="glass-card rounded-[32px] p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#142E2C] text-[#FF8A3D] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#142E2C]">
                  Ayın Kitabı & Ayın Filmi Seçkisi • {cultureData.monthTitle}
                </h2>
                <p className="text-xs text-[#3A5A58] font-medium">
                  Sayfa akışı içinde detayları incele, 5 üzerinden puan ver ve öğrenci yorumlarına katıl
                </p>
              </div>
            </div>

            <div className="flex items-center bg-[#142E2C]/10 p-1 rounded-2xl self-start">
              <button
                type="button"
                onClick={() => setSelectedCultureType('book')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition ${
                  selectedCultureType === 'book'
                    ? 'bg-[#142E2C] text-white shadow-sm'
                    : 'text-[#142E2C] hover:bg-white'
                }`}
              >
                <BookOpen className="w-4 h-4 text-[#FF8A3D]" />
                <span>Ayın Kitabı ({bookAvg} ★)</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedCultureType('movie')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition ${
                  selectedCultureType === 'movie'
                    ? 'bg-[#142E2C] text-white shadow-sm'
                    : 'text-[#142E2C] hover:bg-white'
                }`}
              >
                <Film className="w-4 h-4 text-[#FF8A3D]" />
                <span>Ayın Filmi ({movieAvg} ★)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              onClick={() => setSelectedCultureType('book')}
              className={`cursor-pointer p-5 rounded-3xl border transition space-y-2.5 ${
                selectedCultureType === 'book'
                  ? 'bg-[#142E2C] text-white border-[#142E2C] shadow-md'
                  : 'glass-tile text-[#142E2C]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-[#FF8A3D]">
                  📖 Ayın Kitabı
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FF8A3D] text-white text-xs font-black">
                  ★ {bookAvg} / 5 ({cultureData.book.reviews.length} oy)
                </span>
              </div>
              <h3 className="text-base font-black">{cultureData.book.title}</h3>
              <p
                className={`text-xs ${
                  selectedCultureType === 'book' ? 'text-[#A9C6C1]' : 'text-[#3A5A58]'
                }`}
              >
                {cultureData.book.creator} • {cultureData.book.meta}
              </p>
              <p className="text-xs leading-relaxed opacity-90">
                {cultureData.book.summary}
              </p>
            </div>

            <div
              onClick={() => setSelectedCultureType('movie')}
              className={`cursor-pointer p-5 rounded-3xl border transition space-y-2.5 ${
                selectedCultureType === 'movie'
                  ? 'bg-[#142E2C] text-white border-[#142E2C] shadow-md'
                  : 'glass-tile text-[#142E2C]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-[#FF8A3D]">
                  🎬 Ayın Filmi
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FF8A3D] text-white text-xs font-black">
                  ★ {movieAvg} / 5 ({cultureData.movie.reviews.length} oy)
                </span>
              </div>
              <h3 className="text-base font-black">{cultureData.movie.title}</h3>
              <p
                className={`text-xs ${
                  selectedCultureType === 'movie' ? 'text-[#A9C6C1]' : 'text-[#3A5A58]'
                }`}
              >
                {cultureData.movie.originalTitle} • {cultureData.movie.creator}
              </p>
              <p className="text-xs leading-relaxed opacity-90">
                {cultureData.movie.summary}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#142E2C]/10">
            <form
              onSubmit={handleCultureSubmit}
              className="lg:col-span-5 glass-tile rounded-3xl p-5 space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs sm:text-sm font-black text-[#142E2C] flex items-center gap-1.5">
                  <MessageSquarePlus className="w-4 h-4 text-[#FF8A3D]" />
                  <span>“{activeCultureItem.title}” İçin Puan Ver</span>
                </h4>
                <span className="text-xs font-black text-white bg-[#FF8A3D] px-2.5 py-0.5 rounded-full">
                  {cultureRating} / 5 ★
                </span>
              </div>

              <p className="text-xs font-bold text-[#3A5A58] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#FF8A3D] shrink-0" />
                <span>{activeCultureItem.discussionInfo}</span>
              </p>

              <div className="flex items-center gap-2 py-1">
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const filled = (cultureHoverRating || cultureRating) >= starValue;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onMouseEnter={() => setCultureHoverRating(starValue)}
                      onMouseLeave={() => setCultureHoverRating(0)}
                      onClick={() => setCultureRating(starValue)}
                      className={`flex-1 py-2 rounded-xl border text-xs font-black flex items-center justify-center gap-1 transition ${
                        filled
                          ? 'bg-[#142E2C] border-[#142E2C] text-[#FF8A3D]'
                          : 'bg-[#F6FAF9] border-[#DCEAE7] text-slate-400'
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          filled ? 'fill-[#FF8A3D] text-[#FF8A3D]' : 'text-slate-300'
                        }`}
                      />
                      <span>{starValue}</span>
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={2}
                value={cultureComment}
                onChange={(e) => setCultureComment(e.target.value)}
                placeholder={`"${activeCultureItem.title}" hakkındaki yorumunu yaz...`}
                className="w-full p-3.5 rounded-2xl bg-[#F6FAF9] border border-[#DCEAE7] text-xs text-[#142E2C]"
              />

              {cultureSubmittedMsg && (
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 bg-emerald-500/20 px-3 py-2 rounded-xl">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{cultureSubmittedMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-2xl bg-[#FF8A3D] hover:bg-[#E66B1F] text-white font-black text-xs transition"
              >
                Puanı ({cultureRating}/5 ★) ve Yorumu Kaydet
              </button>
            </form>

            <div className="lg:col-span-7 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#3A5A58]">
                  {activeCultureItem.type} Değerlendirmeleri ({activeCultureItem.reviews.length})
                </h4>
                <span className="text-xs font-black text-[#142E2C]">
                  Ortalama: ★ {activeCultureAvg} / 5.0
                </span>
              </div>

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {activeCultureItem.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl glass-tile space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#142E2C]">
                        {rev.studentName}{' '}
                        <span className="font-semibold text-[11px] text-[#3A5A58]">
                          • {rev.department}
                        </span>
                      </span>
                      <span className="text-xs font-black text-[#FF8A3D]">
                        {'★'.repeat(rev.rating)}
                      </span>
                    </div>
                    <p className="text-xs text-[#1D3534] leading-relaxed">
                      {rev.comment}
                    </p>
                    <p className="text-[10px] text-[#3A5A58] font-medium">
                      {rev.date}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. CAMPUS STUDENT NETWORK (KVKK Gizli Mod Respected) */}
      {subTab === 'network' && (
        <section className="glass-card rounded-[32px] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#142E2C]">
                ABÜ Ortak Öğrenci Ağı & Topluluk Görevlileri ({allStudentsWithCurrent.length})
              </h2>
              <p className="text-xs text-[#3A5A58] font-medium">
                Takip şartı olmadan ABÜ öğrencilerini gör; “Gizli Mod” seçen öğrencilerin konumu KVKK gereği gizlenir
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#142E2C] text-[#A9C6C1] text-xs font-bold inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#FF8A3D]" />
              <span>KVKK Gizli Mod Destekli</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allStudentsWithCurrent.map((stu) => {
              const isPrivate = stu.status === 'Gizli Mod';
              const st =
                STATUS_OPTIONS.find((s) => s.id === stu.status) ||
                STATUS_OPTIONS[0];
              const isMe = stu.email === currentUser.email;
              return (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() => onOpenNetworkModal(stu)}
                  className="p-4 rounded-3xl glass-tile hover:border-[#FF8A3D] transition flex flex-col justify-between text-left gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${
                        stu.avatarBg || 'from-[#142E2C] to-[#3A5A58]'
                      } text-white font-black text-xs flex items-center justify-center shrink-0`}
                    >
                      {stu.initials}
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-black border ${st.badgeClass}`}
                    >
                      {st.emoji} {isPrivate ? 'Gizli Mod' : st.label}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm font-black text-[#142E2C]">
                      {isMe ? `${stu.name} (Sen)` : stu.name}
                    </p>
                    <p className="text-xs text-[#3A5A58] font-medium">
                      {stu.department} • {stu.grade}
                    </p>
                    {stu.titleBadges?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {stu.titleBadges.map((b) => (
                          <span
                            key={b}
                            className="px-2 py-0.5 rounded-full bg-[#FF8A3D] text-white text-[10px] font-black"
                          >
                            🏅 {b}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-[11px] text-[#3A5A58] mt-2">
                      {isPrivate
                        ? '🙈 Konum ve kampüs durumu gizli tutuluyor'
                        : `📍 ${stu.locationNote || st.desc}`}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
