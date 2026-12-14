import React, { useState } from 'react';
import {
  BookOpenCheck,
  Clock,
  MapPin,
  AlertTriangle,
  Plus,
  Minus,
  CalendarDays,
  CheckCircle2,
} from 'lucide-react';
import { ABU_SCHEDULE_RULES } from '../data/mockCampusData';

export default function CourseScheduleSection({
  courses,
  onAdjustAbsence,
  onAddCourse,
  isLunchBreakActive,
}) {
  const [selectedDay, setSelectedDay] = useState('Tümü');
  const [showAddForm, setShowAddForm] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [day, setDay] = useState('Cuma');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('11:40');
  const [room, setRoom] = useState('Maltepe • 1. Kat (Zemin) Derslik 105');
  const [instructor, setInstructor] = useState('Dr. Öğr. Üyesi Irmak Uzun Bayar');

  const days = ['Tümü', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
  const filteredCourses =
    selectedDay === 'Tümü'
      ? courses
      : courses.filter((c) => c.day === selectedDay);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    onAddCourse({
      id: `crs-${Date.now()}`,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      instructor: instructor.trim() || 'ABÜ Öğretim Üyesi',
      day,
      dayIndex: days.indexOf(day),
      startTime,
      endTime,
      room: room.trim() || 'Maltepe • 1. Kat (Zemin)',
      blockType:
        startTime < '11:40'
          ? 'Sabah Dersleri'
          : endTime >= '17:30'
          ? 'Akşam Kapanış (18:00 - 18:10)'
          : 'Öğleden Sonra Dersleri',
      absencesUsed: 0,
      absenceLimit: 4,
      isNextClass: false,
    });
    setCode('');
    setName('');
    setShowAddForm(false);
  };

  return (
    <section className="glass-card rounded-[32px] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#36517D] text-[#E6E2FF] flex items-center justify-center shrink-0">
            <BookOpenCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-[#36517D]">
                Kişisel Ders Programım & Devamsızlık Sayacı
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#36517D] text-[#DCE8FF] text-[10px] font-black">
                ABÜ {ABU_SCHEDULE_RULES.classStart} – {ABU_SCHEDULE_RULES.classEnd}
              </span>
            </div>
            <p className="text-xs text-[#5B6E8C] font-medium">
              Sabah/Öğleden Sonra oturumları ve 11:40 – 12:20 öğle arası kuralına göre otomatik hizalanır
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="px-4 py-2 rounded-full bg-[#7D71C4] hover:bg-[#675AB2] text-white text-xs font-black inline-flex items-center gap-1.5 self-start sm:self-center shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>Ders Ekle</span>
        </button>
      </div>

      {/* Lunch Break Reminder Bar */}
      <div
        className={`p-3.5 rounded-2xl border text-xs font-bold flex flex-wrap items-center justify-between gap-2 ${
          isLunchBreakActive
            ? 'bg-amber-500/20 border-amber-500/40 text-amber-950'
            : 'bg-white border-[#DCE5F5] text-[#36517D]'
        }`}
      >
        <span className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-[#7D71C4] shrink-0" />
          <span>
            ABÜ Ders Akışı: <strong>Sabah Dersleri (09:00 - 11:40)</strong> •{' '}
            <strong>Öğle Arası (11:40 - 12:20)</strong> •{' '}
            <strong>Öğleden Sonra (12:20 - 17:00)</strong> •{' '}
            <strong>Akşam Kapanış (18:00 - 18:10)</strong>
          </span>
        </span>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="glass-tile p-4 rounded-3xl space-y-3 border border-[#7D71C4]/40"
        >
          <p className="text-xs font-black text-[#36517D]">
            Programına Yeni Ders Ekle:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ders Kodu (Örn: MIS 310)"
              className="px-3 py-2 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
            />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ders Adı"
              className="px-3 py-2 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-semibold text-[#36517D]"
            />
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="px-3 py-2 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
            >
              {days.slice(1).map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="flex items-center gap-1.5">
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="flex-1 px-3 py-2 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
              />
              <span className="text-xs font-black text-[#5B6E8C]">-</span>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="flex-1 px-3 py-2 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-bold text-[#36517D]"
              />
            </div>
            <input
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="Derslik / Amfi"
              className="px-3 py-2 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-semibold text-[#36517D]"
            />
            <input
              type="text"
              value={instructor}
              onChange={(e) => setInstructor(e.target.value)}
              placeholder="Öğretim Üyesi"
              className="px-3 py-2 rounded-2xl bg-[#F6F8FF] border border-[#DCE5F5] text-xs font-semibold text-[#36517D]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-1.5 rounded-xl bg-[#F6F8FF] text-xs font-bold text-[#5B6E8C]"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-[#36517D] text-white text-xs font-black"
            >
              Programa Kaydet
            </button>
          </div>
        </form>
      )}

      {/* Day Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {days.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setSelectedDay(d)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition ${
              selectedDay === d
                ? 'bg-[#36517D] text-white border-[#36517D]'
                : 'bg-white text-[#36517D] border-[#DCE5F5]'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Course Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCourses.map((course) => {
          const remaining = Math.max(0, course.absenceLimit - course.absencesUsed);
          const isDanger = remaining <= 1;
          const pct = Math.min(
            100,
            Math.round((course.absencesUsed / course.absenceLimit) * 100)
          );

          return (
            <div
              key={course.id}
              className={`p-4 rounded-3xl border flex flex-col justify-between space-y-3 ${
                course.isNextClass
                  ? 'bg-[#36517D] text-white border-[#36517D] shadow-md'
                  : 'glass-tile text-[#36517D]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                      course.isNextClass
                        ? 'bg-[#7D71C4] text-white'
                        : 'bg-[#36517D] text-[#E6E2FF]'
                    }`}
                  >
                    {course.code} • {course.day}
                  </span>
                  {course.isNextClass && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black">
                      Sıradaki Dersin
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="text-sm font-black leading-snug">
                    {course.name}
                  </h4>
                  <p
                    className={`text-xs font-medium mt-0.5 ${
                      course.isNextClass ? 'text-[#DCE8FF]' : 'text-[#5B6E8C]'
                    }`}
                  >
                    {course.instructor}
                  </p>
                </div>

                <div
                  className={`p-2.5 rounded-2xl text-xs font-bold space-y-1 ${
                    course.isNextClass
                      ? 'bg-white/10 text-white'
                      : 'bg-[#F6F8FF] text-[#36517D]'
                  }`}
                >
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#7D71C4]" />
                    <span>
                      {course.startTime} – {course.endTime} ({course.blockType})
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#7D71C4]" />
                    <span>{course.room}</span>
                  </p>
                </div>
              </div>

              {/* Attendance / Absence Counter */}
              <div
                className={`p-3 rounded-2xl space-y-2 border ${
                  course.isNextClass
                    ? 'bg-white/10 border-white/15'
                    : isDanger
                    ? 'bg-rose-500/10 border-rose-500/30'
                    : 'bg-[#F6F8FF] border-[#DCE5F5]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="flex items-center gap-1">
                    {isDanger ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    )}
                    <span>
                      Devamsızlık: {course.absencesUsed} / {course.absenceLimit}
                    </span>
                  </span>
                  <span
                    className={
                      isDanger
                        ? 'text-rose-500'
                        : course.isNextClass
                        ? 'text-emerald-300'
                        : 'text-emerald-700'
                    }
                  >
                    {remaining} hak kaldı
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-slate-300/40 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isDanger ? 'bg-rose-500' : 'bg-[#7D71C4]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onAdjustAbsence(course.id, -1)}
                    className="w-7 h-7 rounded-xl bg-white text-[#36517D] border border-[#DCE5F5] flex items-center justify-center hover:bg-slate-100 transition"
                    title="Devamsızlık azalt"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdjustAbsence(course.id, 1)}
                    className="px-2.5 h-7 rounded-xl bg-[#7D71C4] hover:bg-[#675AB2] text-white text-[11px] font-black inline-flex items-center gap-1 transition"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Devamsızlık Ekle</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
