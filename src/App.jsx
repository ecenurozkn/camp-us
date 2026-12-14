import React, { useState, useEffect } from 'react';
import {
  Home,
  CalendarDays,
  Users,
  Library,
  UtensilsCrossed,
  ShieldAlert,
  Smartphone,
  LogOut,
  RotateCcw,
  X,
  Share,
  PlusSquare,
  Award,
  HeartPulse,
  Briefcase,
} from 'lucide-react';

import {
  STATUS_OPTIONS,
  INITIAL_STUDENTS,
  INITIAL_CULTURE_PICKS,
  INITIAL_LIBRARY_DATA,
  INITIAL_CLUBS,
  INITIAL_EVENT_PROPOSALS,
  INITIAL_FEED_POSTS,
  INITIAL_ESCALATOR_STATE,
  INITIAL_GARDEN_DEALS,
  INITIAL_SAFETY_REPORTS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_COURSE_SCHEDULE,
  PROFESSOR_OFFICE_HOURS,
} from './data/mockCampusData';

import AuthScreen from './components/AuthScreen';
import DashboardTab from './components/DashboardTab';
import CalendarAnnouncementsTab from './components/CalendarAnnouncementsTab';
import ClubsSocialHubTab from './components/ClubsSocialHubTab';
import LibraryTab from './components/LibraryTab';
import CafeteriaTab from './components/CafeteriaTab';
import SafetyReportTab from './components/SafetyReportTab';
import SksAdminPanel from './components/SksAdminPanel';
import SksAdminLoginModal from './components/SksAdminLoginModal';
import CampusNetworkModal from './components/CampusNetworkModal';
import CafeteriaModal from './components/CafeteriaModal';
import EmergencyInfirmaryModal from './components/EmergencyInfirmaryModal';
import { loadSafeStorage, isCurrentlyLunchBreak } from './utils/security';

const STORAGE_KEYS = {
  USER: 'campus_abu_user_v4',
  STUDENTS: 'campus_abu_students_v4',
  CULTURE: 'campus_abu_culture_v4',
  LIBRARY: 'campus_abu_library_v4',
  CLUBS: 'campus_abu_clubs_v4',
  PROPOSALS: 'campus_abu_proposals_v4',
  POSTS: 'campus_abu_posts_v4',
  CAMPUS_MODE: 'campus_abu_mode_v4',
  ESCALATOR: 'campus_abu_escalator_v4',
  DEALS: 'campus_abu_deals_v4',
  SAFETY: 'campus_abu_safety_v4',
  ANNOUNCEMENTS: 'campus_abu_announcements_v5',
  LUNCH_BREAK: 'campus_abu_lunch_break_v5',
  COURSES: 'campus_abu_courses_v5',
  PROFESSORS: 'campus_abu_professors_v5',
  CAMPUS: 'campus_abu_campus_v5',
};

const isNonEmptyArray = (v) => Array.isArray(v) && v.length > 0;
const isValidUser = (v) =>
  v === null ||
  (typeof v === 'object' &&
    v !== null &&
    typeof v.name === 'string' &&
    typeof v.email === 'string');
const isValidLibrary = (v) =>
  typeof v === 'object' &&
  v !== null &&
  typeof v.currentUsers === 'number' &&
  typeof v.totalCapacity === 'number' &&
  v.totalCapacity > 0 &&
  Array.isArray(v.studyRooms);
const isValidCulture = (v) =>
  typeof v === 'object' &&
  v !== null &&
  v.book &&
  Array.isArray(v.book.reviews) &&
  v.movie &&
  Array.isArray(v.movie.reviews);
const isValidEscalator = (v) =>
  typeof v === 'object' && v !== null && typeof v.isWorking === 'boolean';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.USER, INITIAL_STUDENTS[0], isValidUser)
  );
  const [students, setStudents] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS, isNonEmptyArray)
  );
  const [cultureData, setCultureData] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.CULTURE, INITIAL_CULTURE_PICKS, isValidCulture)
  );
  const [libraryData, setLibraryData] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.LIBRARY, INITIAL_LIBRARY_DATA, isValidLibrary)
  );
  const [clubs, setClubs] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.CLUBS, INITIAL_CLUBS, isNonEmptyArray)
  );
  const [proposals, setProposals] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.PROPOSALS, INITIAL_EVENT_PROPOSALS, Array.isArray)
  );
  const [feedPosts, setFeedPosts] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.POSTS, INITIAL_FEED_POSTS, Array.isArray)
  );
  const [campusModeId, setCampusModeId] = useState(() =>
    loadSafeStorage(
      STORAGE_KEYS.CAMPUS_MODE,
      isCurrentlyLunchBreak() ? 'lunch_break' : 'open',
      (v) => typeof v === 'string'
    )
  );
  const [escalatorState, setEscalatorState] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.ESCALATOR, INITIAL_ESCALATOR_STATE, isValidEscalator)
  );
  const [gardenDeals, setGardenDeals] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.DEALS, INITIAL_GARDEN_DEALS, Array.isArray)
  );
  const [safetyReports, setSafetyReports] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.SAFETY, INITIAL_SAFETY_REPORTS, Array.isArray)
  );
  const [announcements, setAnnouncements] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS, Array.isArray)
  );
  const [courses, setCourses] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.COURSES, INITIAL_COURSE_SCHEDULE, Array.isArray)
  );
  const [professors, setProfessors] = useState(() =>
    loadSafeStorage(STORAGE_KEYS.PROFESSORS, PROFESSOR_OFFICE_HOURS, isNonEmptyArray)
  );
  const [abuSyncState, setAbuSyncState] = useState({
    mode: 'fallback',
    loading: false,
    syncedAt: null,
    lastNotice: '',
    sources: {
      announcements: 'fallback',
      news: 'fallback',
      erasmus: 'fallback',
      calendar: 'fallback',
      faculty: 'verified',
    },
    erasmusAlerts: [],
    academicCalendar: [],
  });
  const [isLunchBreakActive, setIsLunchBreakActive] = useState(() =>
    loadSafeStorage(
      STORAGE_KEYS.LUNCH_BREAK,
      isCurrentlyLunchBreak(),
      (v) => typeof v === 'boolean'
    )
  );
  // Active Campus: 'maltepe' (Demirtepe Tek Bina) | 'kizilay' (Kızılay Hazırlık Binası)
  const [activeCampusId, setActiveCampusId] = useState(() =>
    loadSafeStorage(
      STORAGE_KEYS.CAMPUS,
      'maltepe',
      (v) => v === 'maltepe' || v === 'kizilay'
    )
  );

  // Role Toggle: 'student' | 'admin' (SKS / Yönetim Paneli — persisted in sessionStorage for tab duration)
  const [userRole, setUserRole] = useState('student');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem('campus_abu_admin_session_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [adminLoginModalOpen, setAdminLoginModalOpen] = useState(false);

  // Active Navigation Tab (5 main tabs + 'safety' quick access)
  const [activeTab, setActiveTab] = useState('dashboard');
  const [calendarSubView, setCalendarSubView] = useState('all');
  const [clubsSocialSubTab, setClubsSocialSubTab] = useState('clubs');

  // Modals
  const [infirmaryModalOpen, setInfirmaryModalOpen] = useState(false);
  const [cafeteriaModalOpen, setCafeteriaModalOpen] = useState(false);
  const [networkModalOpen, setNetworkModalOpen] = useState(false);
  const [selectedNetworkStudent, setSelectedNetworkStudent] = useState(null);

  // PWA Install Prompt
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPwaGuideModal, setShowPwaGuideModal] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Persist states
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch {}
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    } catch {}
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CULTURE, JSON.stringify(cultureData));
    } catch {}
  }, [cultureData]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LIBRARY, JSON.stringify(libraryData));
    } catch {}
  }, [libraryData]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CLUBS, JSON.stringify(clubs));
    } catch {}
  }, [clubs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROPOSALS, JSON.stringify(proposals));
    } catch {}
  }, [proposals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(feedPosts));
    } catch {}
  }, [feedPosts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CAMPUS_MODE, JSON.stringify(campusModeId));
    } catch {}
  }, [campusModeId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ESCALATOR, JSON.stringify(escalatorState));
    } catch {}
  }, [escalatorState]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DEALS, JSON.stringify(gardenDeals));
    } catch {}
  }, [gardenDeals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SAFETY, JSON.stringify(safetyReports));
    } catch {}
  }, [safetyReports]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.ANNOUNCEMENTS,
        JSON.stringify(announcements)
      );
    } catch {}
  }, [announcements]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
    } catch {}
  }, [courses]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFESSORS, JSON.stringify(professors));
    } catch {}
  }, [professors]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CAMPUS, JSON.stringify(activeCampusId));
    } catch {}
  }, [activeCampusId]);

  // Live sync from Vercel Serverless /api/abu-sync (30-min cached, silent fallback)
  const handleSyncFromAbu = async ({ silent = false } = {}) => {
    setAbuSyncState((prev) => ({
      ...prev,
      loading: true,
      lastNotice: silent ? prev.lastNotice : '',
    }));

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch('/api/abu-sync', { signal: controller.signal });
      clearTimeout(timer);

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (Array.isArray(data.announcements) && data.announcements.length > 0) {
        setAnnouncements((prev) => {
          const customOnes = prev.filter((a) => a.id.startsWith('ann-custom-'));
          return [...customOnes, ...data.announcements];
        });
      }

      setAbuSyncState({
        mode: data.mode === 'live' ? 'live' : 'fallback',
        loading: false,
        syncedAt: data.syncedAt || new Date().toISOString(),
        lastNotice: silent
          ? ''
          : data.mode === 'live'
          ? `ankarabilim.edu.tr canlı akışı başarıyla senkronize edildi (${data.announcements?.length || 0} resmi duyuru/haber).`
          : 'Doğrulanmış ankarabilim.edu.tr yedek verileri yüklendi.',
        sources: data.sources || {
          announcements: 'live',
          news: 'live',
          erasmus: 'live',
          calendar: 'live',
          faculty: 'verified',
        },
        erasmusAlerts: Array.isArray(data.erasmusAlerts) ? data.erasmusAlerts : [],
        academicCalendar: Array.isArray(data.academicCalendar)
          ? data.academicCalendar
          : [],
      });
    } catch {
      setAbuSyncState((prev) => ({
        ...prev,
        mode: 'fallback',
        loading: false,
        lastNotice: silent
          ? ''
          : 'Şu an doğrulanmış ankarabilim.edu.tr yedek verileri gösteriliyor.',
      }));
    }
  };

  useEffect(() => {
    handleSyncFromAbu({ silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdateProfessorOfficeHours = (profId, patch) => {
    setProfessors((prev) =>
      prev.map((p) => (p.id === profId ? { ...p, ...patch } : p))
    );
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.LUNCH_BREAK,
        JSON.stringify(isLunchBreakActive)
      );
    } catch {}
  }, [isLunchBreakActive]);

  // Open SKS Admin Panel (prompts login if not authenticated)
  const handleRequestAdminAccess = () => {
    if (isAdminAuthenticated) {
      setUserRole('admin');
    } else {
      setAdminLoginModalOpen(true);
    }
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminAuthenticated(true);
    try {
      sessionStorage.setItem('campus_abu_admin_session_v1', 'true');
    } catch {}
    setAdminLoginModalOpen(false);
    setUserRole('admin');
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem('campus_abu_admin_session_v1');
    } catch {}
    setUserRole('student');
  };

  // Navigation helper supporting deep sub-view links
  const handleNavigateTab = (tabId, subView) => {
    setUserRole('student');
    setActiveTab(tabId);
    if (tabId === 'calendar' && subView) {
      setCalendarSubView(subView);
    }
    if (tabId === 'clubs_social' && subView) {
      setClubsSocialSubTab(subView);
    }
  };

  // Handlers
  const handleLogin = (studentObj) => {
    setCurrentUser(studentObj);
    setStudents((prev) => {
      const exists = prev.some((s) => s.email === studentObj.email);
      if (exists) {
        return prev.map((s) =>
          s.email === studentObj.email ? { ...s, ...studentObj } : s
        );
      }
      return [studentObj, ...prev];
    });
    setActiveTab('dashboard');
  };

  const handleUpdateMyStatus = (newStatus) => {
    if (!currentUser) return;
    const updated = { ...currentUser, status: newStatus, updatedAt: 'Şimdi' };
    setCurrentUser(updated);
    setStudents((prev) =>
      prev.map((s) => (s.email === updated.email ? updated : s))
    );
    setFeedPosts((prev) =>
      prev.map((p) =>
        p.authorEmail === updated.email ? { ...p, authorStatus: newStatus } : p
      )
    );
  };

  const handleAdminUpdateStudentBadges = (studentEmail, newBadges) => {
    if (!isAdminAuthenticated) return;
    setStudents((prev) =>
      prev.map((s) =>
        s.email === studentEmail ? { ...s, titleBadges: newBadges } : s
      )
    );
    if (currentUser && currentUser.email === studentEmail) {
      setCurrentUser((prev) =>
        prev ? { ...prev, titleBadges: newBadges } : prev
      );
    }
    setFeedPosts((prev) =>
      prev.map((p) =>
        p.authorEmail === studentEmail ? { ...p, authorBadges: newBadges } : p
      )
    );
  };

  const handleDeletePost = (postId) => {
    if (!isAdminAuthenticated) return;
    setFeedPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleToggleLunchBreakSimulation = () => {
    setIsLunchBreakActive((prev) => {
      const next = !prev;
      setCampusModeId(next ? 'lunch_break' : 'open');
      return next;
    });
  };

  const handleChangeCampusMode = (modeId) => {
    setCampusModeId(modeId);
    if (modeId === 'lunch_break') {
      setIsLunchBreakActive(true);
    } else if (modeId === 'open') {
      setIsLunchBreakActive(false);
    }
  };

  const handleUpdateEscalator = (isWorkingNow) => {
    setEscalatorState((prev) => ({
      ...prev,
      isWorking: isWorkingNow,
      workflowStatus: isWorkingNow ? 'resolved' : 'reviewing',
      lastReportedBy:
        userRole === 'admin'
          ? 'ABÜ Yapı İşleri / SKS'
          : currentUser?.name || 'ABÜ Öğrencisi',
      lastUpdated: 'Şimdi',
      confirmCount: prev.confirmCount + 1,
    }));
  };

  const handleAddGardenDeal = (newDeal) => {
    setGardenDeals((prev) => [newDeal, ...prev]);
  };

  const handleLikeGardenDeal = (dealId) => {
    setGardenDeals((prev) =>
      prev.map((d) => {
        if (d.id !== dealId) return d;
        const nextLiked = !d.likedByMe;
        return {
          ...d,
          likedByMe: nextLiked,
          likes: nextLiked ? d.likes + 1 : Math.max(0, d.likes - 1),
        };
      })
    );
  };

  const handleAddSafetyReport = (newReport) => {
    setSafetyReports((prev) => [newReport, ...prev]);
  };

  const handleConfirmSafetyReport = (reportId) => {
    setSafetyReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        const nextConfirmed = !r.confirmedByMe;
        return {
          ...r,
          confirmedByMe: nextConfirmed,
          confirmedCount: nextConfirmed
            ? r.confirmedCount + 1
            : Math.max(0, r.confirmedCount - 1),
        };
      })
    );
  };

  const handleApproveSafetyReport = (reportId) => {
    setSafetyReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              isApprovedForStudents: true,
              workflowStatus: 'reviewing',
              status: 'Güvenlik Onaylı • Öğrencilere Yayınlandı',
            }
          : r
      )
    );
  };

  const handleResolveSafetyReport = (reportId) => {
    setSafetyReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        const nextResolved = !r.isResolved;
        if (r.location.includes('Yürüyen Merdiven')) {
          setEscalatorState((esc) => ({
            ...esc,
            isWorking: nextResolved,
            workflowStatus: nextResolved ? 'resolved' : 'reviewing',
            lastUpdated: 'Şimdi (SKS Güncelledi)',
          }));
        }
        return {
          ...r,
          isResolved: nextResolved,
          isApprovedForStudents: true,
          workflowStatus: nextResolved ? 'resolved' : 'reviewing',
          status: nextResolved
            ? 'Çözüldü • SKS / Teknik Ekip Onayladı'
            : 'İnceleniyor • Ekip Yönlendirildi',
        };
      })
    );
  };

  const handleApproveProposal = (proposalId) => {
    const target = proposals.find((p) => p.id === proposalId);
    setProposals((prev) =>
      prev.map((p) =>
        p.id === proposalId
          ? { ...p, status: 'SKS Onaylandı • Takvime Alındı ✅' }
          : p
      )
    );
    if (target) {
      setClubs((prev) =>
        prev.map((c) =>
          c.id === target.clubId
            ? {
                ...c,
                events: [
                  {
                    id: `ce-sks-${Date.now()}`,
                    title: `[SKS Onaylı] ${target.title}`,
                    date: 'Aralık 2026',
                    time: '15:30',
                    location: 'ABÜ Konferans Salonu / Bahçe',
                  },
                  ...c.events,
                ],
              }
            : c
        )
      );
    }
  };

  const handleAdjustAbsence = (courseId, delta) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        const nextVal = Math.max(0, Math.min(c.absenceLimit + 2, c.absencesUsed + delta));
        return { ...c, absencesUsed: nextVal };
      })
    );
  };

  const handleAddCourse = (newCourse) => {
    setCourses((prev) => [...prev, newCourse]);
  };

  const handleAddClubEvent = (clubId, newEvent) => {
    setClubs((prev) =>
      prev.map((c) =>
        c.id === clubId ? { ...c, events: [newEvent, ...c.events] } : c
      )
    );
  };

  const handleAddAnnouncement = (newAnn) => {
    setAnnouncements((prev) => [newAnn, ...prev]);
  };

  const handleAddCultureReview = (type, newReview) => {
    setCultureData((prev) => {
      const target = prev[type];
      return {
        ...prev,
        [type]: {
          ...target,
          reviews: [newReview, ...target.reviews],
        },
      };
    });
  };

  const handleToggleStudyRoom = (roomId) => {
    setLibraryData((prev) => ({
      ...prev,
      studyRooms: prev.studyRooms.map((r) => {
        if (r.id !== roomId) return r;
        const nextAvailable = !r.isAvailable;
        return {
          ...r,
          isAvailable: nextAvailable,
          currentGroup: nextAvailable
            ? null
            : `${currentUser?.name || 'ABÜ Öğrenci'} Çalışma Grubu`,
          availableAt: nextAvailable ? 'Şu an müsait' : '1 saat içinde boşalacak',
        };
      }),
    }));
  };

  const handleChangeLibraryOccupancy = (newUsersCount) => {
    setLibraryData((prev) => ({
      ...prev,
      currentUsers: newUsersCount,
      lastUpdated: 'Şimdi Güncellendi',
    }));
  };

  const handleUpvoteProposal = (proposalId) => {
    setProposals((prev) =>
      prev.map((p) => {
        if (p.id !== proposalId) return p;
        const nextVoted = !p.votedByMe;
        return {
          ...p,
          votedByMe: nextVoted,
          votes: nextVoted ? p.votes + 1 : Math.max(0, p.votes - 1),
        };
      })
    );
  };

  const handleAddProposal = (newProp) => {
    setProposals((prev) => [newProp, ...prev]);
  };

  const handleAddPost = (newPost) => {
    setFeedPosts((prev) => [newPost, ...prev]);
  };

  const handleToggleLike = (postId) => {
    setFeedPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.likedByMe;
        return {
          ...p,
          likedByMe: nextLiked,
          likes: nextLiked ? p.likes + 1 : Math.max(0, p.likes - 1),
        };
      })
    );
  };

  const handleAddComment = (postId, commentObj) => {
    setFeedPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, commentObj] } : p
      )
    );
  };

  const handleResetDemoData = () => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setCurrentUser(INITIAL_STUDENTS[0]);
    setStudents(INITIAL_STUDENTS);
    setCultureData(INITIAL_CULTURE_PICKS);
    setLibraryData(INITIAL_LIBRARY_DATA);
    setClubs(INITIAL_CLUBS);
    setProposals(INITIAL_EVENT_PROPOSALS);
    setFeedPosts(INITIAL_FEED_POSTS);
    setCampusModeId('open');
    setEscalatorState(INITIAL_ESCALATOR_STATE);
    setGardenDeals(INITIAL_GARDEN_DEALS);
    setSafetyReports(INITIAL_SAFETY_REPORTS);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setCourses(INITIAL_COURSE_SCHEDULE);
    setProfessors(PROFESSOR_OFFICE_HOURS);
    setActiveCampusId('maltepe');
    setIsLunchBreakActive(isCurrentlyLunchBreak());
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem('campus_abu_admin_session_v1');
    } catch {}
    setAdminLoginModalOpen(false);
    setUserRole('student');
    setActiveTab('dashboard');
  };

  const handleInstallPwaClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    } else {
      setShowPwaGuideModal(true);
    }
  };

  if (!currentUser) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  const currentStatusMeta =
    STATUS_OPTIONS.find((s) => s.id === currentUser.status) || STATUS_OPTIONS[0];

  // 5 Clean Main Bottom/Desktop Tabs (Library and Cafeteria remain completely independent)
  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Ana Sayfa', shortLabel: 'Ana Sayfa', icon: Home },
    { id: 'library', label: 'Kütüphane', shortLabel: 'Kütüphane', icon: Library },
    { id: 'cafeteria', label: 'Yemekhane', shortLabel: 'Yemekhane', icon: UtensilsCrossed },
    { id: 'clubs_social', label: 'Kulüp & Sosyal', shortLabel: 'Sosyal', icon: Users },
    { id: 'calendar', label: 'Kampüs & Akademik', shortLabel: 'Akademik', icon: CalendarDays },
  ];

  const unresolvedSafetyCount = safetyReports.filter((r) => !r.isResolved).length;

  return (
    <div className="min-h-screen pt-safe flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-28 lg:pb-14">
      {/* TOP HEADER (Crisp Solid Surface, Zero Blur, Role Toggle + Safety & Infirmary Quick Actions) */}
      <header className="my-3.5 glass-card rounded-3xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Brand Logo */}
        <div
          onClick={() => handleNavigateTab('dashboard')}
          className="cursor-pointer flex items-center gap-2.5 shrink-0"
        >
          <img
            src="./icon-192.png?v=3"
            alt="Camp’Us ABÜ Icon"
            className="w-10 h-10 rounded-2xl shadow-md border border-white shrink-0"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base sm:text-lg font-black tracking-tight text-[#36517D] leading-none">
                Camp<span className="text-[#7D71C4]">’</span>
                <span className="text-[#5B6E8C]">Us</span>
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-[#36517D] text-[#E6E2FF] text-[10px] font-black">
                ABÜ
              </span>
            </div>
            <p className="text-[11px] font-bold text-[#5B6E8C] truncate max-w-[125px] sm:max-w-[180px] mt-0.5">
              {userRole === 'admin'
                ? 'SKS / Yönetim Görünümü'
                : activeCampusId === 'kizilay'
                ? 'Kızılay Hazırlık Binası'
                : 'Maltepe Kampüsü (Demirtepe)'}
            </p>
          </div>
        </div>

        {/* Campus Switcher Pill: Maltepe (Demirtepe) ↔ Kızılay Hazırlık */}
        {userRole === 'student' && (
          <div
            aria-label="Kampüs Seçici"
            className="flex items-center bg-[#F6F8FF] border border-[#DCE5F5] p-1 rounded-full shrink-0"
          >
            <button
              type="button"
              onClick={() => setActiveCampusId('maltepe')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-black transition ${
                activeCampusId === 'maltepe'
                  ? 'bg-[#36517D] text-white shadow-sm'
                  : 'text-[#5B6E8C] hover:text-[#36517D]'
              }`}
            >
              🏛️ Maltepe
            </button>
            <button
              type="button"
              onClick={() => setActiveCampusId('kizilay')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-black transition ${
                activeCampusId === 'kizilay'
                  ? 'bg-[#7D71C4] text-white shadow-sm'
                  : 'text-[#5B6E8C] hover:text-[#36517D]'
              }`}
            >
              📘 Kızılay Hazırlık
            </button>
          </div>
        )}

        {/* Center (Desktop lg+): 5-Tab Pill Bar (shown in Student View) */}
        {userRole === 'student' && (
          <nav
            aria-label="Masaüstü Gezinme Kapsülü"
            className="hidden lg:flex items-center gap-1.5 bg-[#36517D] p-1.5 rounded-full shadow-pill border border-white/15"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateTab(item.id)}
                  title={item.label}
                  className={
                    active
                      ? 'bg-white text-[#36517D] rounded-full px-4 py-2 font-black text-xs flex items-center gap-2 shadow-md transition-all'
                      : 'w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white/90 flex items-center justify-center transition-all'
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {active && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>
        )}

        {/* Right: Quick Action Pills (Role Toggle, Safety & Issue Center, Emergency Infirmary, Status) */}
        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          {/* 👔 ONE-CLICK ROLE SWITCHER: ÖĞRENCİ ↔ SKS / YÖNETİM (AUTH PROTECTED) */}
          <button
            type="button"
            onClick={() => {
              if (userRole === 'admin') {
                setUserRole('student');
              } else {
                handleRequestAdminAccess();
              }
            }}
            className={`px-3 py-2 rounded-full text-xs font-black inline-flex items-center gap-1.5 shadow-sm transition border ${
              userRole === 'admin'
                ? 'bg-[#7D71C4] text-white border-[#7D71C4]'
                : 'bg-[#36517D] hover:bg-[#2C4369] text-white border-[#36517D]'
            }`}
            title="ABÜ SKS / Yönetim Paneli Girişi"
          >
            <Briefcase className="w-3.5 h-3.5 text-[#E6E2FF]" />
            <span>{userRole === 'admin' ? '🎓 Öğrenci Modu' : '👔 SKS / Yönetim'}</span>
          </button>

          {/* 🛡️ GÜVENLİK & ARIZA MERKEZİ */}
          <button
            type="button"
            onClick={() => handleNavigateTab('safety')}
            className={`px-3 py-2 rounded-full text-xs font-black inline-flex items-center gap-1.5 transition border relative ${
              userRole === 'student' && activeTab === 'safety'
                ? 'bg-[#36517D] text-white border-[#36517D]'
                : 'bg-white hover:bg-slate-50 text-[#36517D] border-[#DCE5F5]'
            }`}
            title="Kampüs Arıza & Bahçe Güvenlik Merkezi"
          >
            <ShieldAlert className="w-4 h-4 text-[#7D71C4]" />
            <span className="hidden sm:inline">Güvenlik & Arıza</span>
            {unresolvedSafetyCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-black">
                {unresolvedSafetyCount}
              </span>
            )}
          </button>

          {/* 🚨 ACİL REVİR */}
          <button
            type="button"
            onClick={() => setInfirmaryModalOpen(true)}
            className="px-3 py-2 rounded-full bg-gradient-to-r from-[#E26B82] to-[#F08B74] hover:from-[#D15971] hover:to-[#DF7862] text-white text-xs font-black inline-flex items-center gap-1.5 shadow-sm transition"
            title="🚨 Acil Revir / Sağlık Yardımı Çağır"
          >
            <HeartPulse className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">Acil Revir</span>
          </button>

          {/* Status & Title Badges Button */}
          <button
            type="button"
            onClick={() => {
              setSelectedNetworkStudent(currentUser);
              setNetworkModalOpen(true);
            }}
            className={`hidden sm:inline-flex px-2.5 py-2 rounded-full border text-xs font-black items-center gap-1 transition ${currentStatusMeta.badgeClass}`}
            title="Durumunu & Görev Rozetlerini Yönet"
          >
            <span>{currentStatusMeta.emoji}</span>
            <Award className="w-3.5 h-3.5 text-[#7D71C4]" />
          </button>

          {/* PWA Install Button */}
          <button
            type="button"
            onClick={handleInstallPwaClick}
            className="w-9 h-9 rounded-full bg-[#36517D] hover:bg-[#2C4369] text-white flex items-center justify-center shadow-sm transition"
            title="Ana Ekrana Ekle (PWA)"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#E6E2FF]" />
          </button>

          {/* Reset Demo Data */}
          <button
            type="button"
            onClick={handleResetDemoData}
            className="hidden sm:flex w-9 h-9 rounded-full bg-white hover:bg-slate-50 text-[#36517D] items-center justify-center border border-[#DCE5F5] transition"
            title="Demo Verilerini Sıfırla"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={() => {
              setIsAdminAuthenticated(false);
              try {
                sessionStorage.removeItem('campus_abu_admin_session_v1');
              } catch {}
              setUserRole('student');
              setCurrentUser(null);
            }}
            className="w-9 h-9 rounded-full bg-rose-500/15 hover:bg-rose-600 hover:text-white text-rose-800 flex items-center justify-center border border-rose-500/25 transition"
            title="ABÜ Öğrenci Hesabı Değiştir"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* ACTIVE ADMIN MODE STATUS BAR (When browsing student tabs with Admin Mode unlocked) */}
      {isAdminAuthenticated && userRole === 'student' && (
        <div className="mb-3 px-4 py-2.5 rounded-2xl bg-[#36517D] text-white flex flex-wrap items-center justify-between gap-2 text-xs shadow-sm">
          <span className="font-bold flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#7D71C4] text-[10px] font-black uppercase">
              👔 Yönetici Modu Aktif
            </span>
            <span className="text-[#DCE8FF]">
              Kulüp yönetimi, sosyal akış moderasyonu (silme), rozet atama ve güvenlik onayı tüm sekmelerde açık.
            </span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUserRole('admin')}
              className="px-3 py-1 rounded-full bg-white text-[#36517D] font-black text-[11px] hover:bg-[#DCE8FF] transition"
            >
              SKS Paneline Dön
            </button>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="px-3 py-1 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-black text-[11px] transition"
            >
              🔒 Yönetici Çıkış
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 pt-1">
        {userRole === 'admin' && isAdminAuthenticated ? (
          <SksAdminPanel
            safetyReports={safetyReports}
            proposals={proposals}
            students={students}
            libraryData={libraryData}
            gardenDeals={gardenDeals}
            campusModeId={campusModeId}
            escalatorState={escalatorState}
            professors={professors}
            abuSyncState={abuSyncState}
            onSyncFromAbu={() => handleSyncFromAbu({ silent: false })}
            onUpdateProfessorOfficeHours={handleUpdateProfessorOfficeHours}
            onAdminUpdateStudentBadges={handleAdminUpdateStudentBadges}
            onApproveSafetyReport={handleApproveSafetyReport}
            onResolveSafetyReport={handleResolveSafetyReport}
            onApproveProposal={handleApproveProposal}
            onChangeCampusMode={handleChangeCampusMode}
            onUpdateEscalator={handleUpdateEscalator}
            onSwitchToStudentRole={() => setUserRole('student')}
            onAdminLogout={handleAdminLogout}
          />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardTab
                activeCampusId={activeCampusId}
                onChangeActiveCampus={setActiveCampusId}
                currentUser={currentUser}
                onUpdateMyStatus={handleUpdateMyStatus}
                campusModeId={campusModeId}
                onChangeCampusMode={handleChangeCampusMode}
                isLunchBreakActive={isLunchBreakActive}
                onToggleLunchBreakSimulation={handleToggleLunchBreakSimulation}
                courses={courses}
                escalatorState={escalatorState}
                onUpdateEscalator={handleUpdateEscalator}
                gardenDeals={gardenDeals}
                onAddGardenDeal={handleAddGardenDeal}
                onLikeGardenDeal={handleLikeGardenDeal}
                safetyReports={safetyReports}
                cultureData={cultureData}
                libraryData={libraryData}
                onToggleStudyRoom={handleToggleStudyRoom}
                students={students}
                onOpenNetworkModal={(stu) => {
                  setSelectedNetworkStudent(stu);
                  setNetworkModalOpen(true);
                }}
                onOpenCafeteriaModal={() => setCafeteriaModalOpen(true)}
                onOpenInfirmaryModal={() => setInfirmaryModalOpen(true)}
                onNavigateTab={handleNavigateTab}
              />
            )}

            {activeTab === 'library' && (
              <LibraryTab
                libraryData={libraryData}
                onToggleStudyRoom={handleToggleStudyRoom}
                onChangeLibraryOccupancy={handleChangeLibraryOccupancy}
              />
            )}

            {activeTab === 'cafeteria' && (
              <CafeteriaTab
                onOpenCafeteriaModal={() => setCafeteriaModalOpen(true)}
              />
            )}

            {activeTab === 'clubs_social' && (
              <ClubsSocialHubTab
                initialSubTab={clubsSocialSubTab}
                isAdminMode={isAdminAuthenticated}
                clubs={clubs}
                proposals={proposals}
                currentUser={currentUser}
                onUpvoteProposal={handleUpvoteProposal}
                onAddProposal={handleAddProposal}
                onAddClubEvent={handleAddClubEvent}
                onAddAnnouncement={handleAddAnnouncement}
                onAddGardenDeal={handleAddGardenDeal}
                feedPosts={feedPosts}
                onAddPost={handleAddPost}
                onToggleLike={handleToggleLike}
                onAddComment={handleAddComment}
                onDeletePost={handleDeletePost}
                cultureData={cultureData}
                onAddCultureReview={handleAddCultureReview}
                students={students}
                onOpenNetworkModal={(stu) => {
                  setSelectedNetworkStudent(stu);
                  setNetworkModalOpen(true);
                }}
              />
            )}

            {activeTab === 'calendar' && (
              <CalendarAnnouncementsTab
                activeCampusId={activeCampusId}
                initialSubView={calendarSubView}
                announcements={announcements}
                onAddAnnouncement={handleAddAnnouncement}
                currentUser={currentUser}
                isLunchBreakActive={isLunchBreakActive}
                onToggleLunchBreakSimulation={handleToggleLunchBreakSimulation}
                courses={courses}
                onAdjustAbsence={handleAdjustAbsence}
                onAddCourse={handleAddCourse}
                professors={professors}
                abuSyncState={abuSyncState}
                onSyncFromAbu={() => handleSyncFromAbu({ silent: false })}
              />
            )}

            {activeTab === 'safety' && (
              <SafetyReportTab
                activeCampusId={activeCampusId}
                isAdminMode={isAdminAuthenticated}
                safetyReports={safetyReports}
                currentUser={currentUser}
                escalatorState={escalatorState}
                onAddSafetyReport={handleAddSafetyReport}
                onConfirmSafetyReport={handleConfirmSafetyReport}
                onApproveSafetyReport={handleApproveSafetyReport}
                onResolveSafetyReport={handleResolveSafetyReport}
                onSwitchToAdminRole={handleRequestAdminAccess}
              />
            )}
          </>
        )}
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR (5 Clean Independent Tabs: Ana Sayfa, Kütüphane, Yemekhane, Sosyal, Akademik) */}
      {userRole === 'student' && (
        <div className="fixed bottom-4 left-0 right-0 z-40 flex justify-center px-3 lg:hidden pointer-events-none pb-safe">
          <nav
            aria-label="Mobil Alt Gezinme Menüsü"
            className="pointer-events-auto bg-[#36517D] border border-white/20 rounded-full p-1.5 shadow-pill flex items-center gap-1.5"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateTab(item.id)}
                  title={item.label}
                  className={
                    active
                      ? 'bg-white text-[#36517D] rounded-full px-4 py-2.5 font-black text-xs flex items-center gap-1.5 shadow-md transition-all shrink-0'
                      : 'w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white/90 flex items-center justify-center transition-all shrink-0'
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {active && <span>{item.shortLabel}</span>}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* MODALS */}
      <SksAdminLoginModal
        isOpen={adminLoginModalOpen}
        onClose={() => setAdminLoginModalOpen(false)}
        onSuccess={handleAdminLoginSuccess}
      />

      <EmergencyInfirmaryModal
        activeCampusId={activeCampusId}
        isOpen={infirmaryModalOpen}
        onClose={() => setInfirmaryModalOpen(false)}
        currentUser={currentUser}
      />

      <CafeteriaModal
        isOpen={cafeteriaModalOpen}
        onClose={() => setCafeteriaModalOpen(false)}
      />

      <CampusNetworkModal
        isOpen={networkModalOpen}
        onClose={() => {
          setNetworkModalOpen(false);
          setSelectedNetworkStudent(null);
        }}
        students={students}
        currentUser={currentUser}
        isAdminMode={isAdminAuthenticated}
        onUpdateMyStatus={handleUpdateMyStatus}
        onAdminUpdateStudentBadges={handleAdminUpdateStudentBadges}
        feedPosts={feedPosts}
        initialSelectedStudent={selectedNetworkStudent}
      />

      {/* PWA ADD TO HOME SCREEN MODAL */}
      {showPwaGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#36517D]/75 p-4">
          <div className="glass-card w-full max-w-md rounded-[32px] p-6 border border-white space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="./icon-192.png?v=3"
                  alt="Camp’Us ABÜ App Icon"
                  className="w-16 h-16 rounded-2xl shadow-md"
                />
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#7D71C4] text-white text-[10px] font-black">
                    ABÜ Progressive Web App
                  </span>
                  <h3 className="text-base font-black text-[#36517D] mt-1">
                    Camp’Us ABÜ Ana Ekrana Ekle
                  </h3>
                  <p className="text-xs text-[#5B6E8C] font-medium">
                    Yeni “Camp’Us ABÜ” maskot ikonu ile tam ekran deneyim
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPwaGuideModal(false)}
                className="w-8 h-8 rounded-full bg-[#36517D]/10 flex items-center justify-center text-[#36517D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-[#36517D] glass-tile p-4 rounded-2xl">
              <p className="font-black flex items-center gap-1.5">
                <Share className="w-4 h-4 text-[#7D71C4]" />
                <span>iOS (Safari) İçin Kurulum:</span>
              </p>
              <p className="text-[#5B6E8C]">
                Alt menüdeki <strong>Paylaş</strong> butonuna dokunun ve{' '}
                <strong>“Ana Ekrana Ekle” (Add to Home Screen)</strong> seçeneğini seçin.
              </p>
              <hr className="border-[#36517D]/10 my-2" />
              <p className="font-black flex items-center gap-1.5">
                <PlusSquare className="w-4 h-4 text-[#36517D]" />
                <span>Android (Chrome) / Bilgisayar İçin:</span>
              </p>
              <p className="text-[#5B6E8C]">
                Tarayıcı sağ üst menüsünden veya adres çubuğundaki{' '}
                <strong>“Uygulamayı Yükle / Ana Ekrana Ekle”</strong> butonuna dokunun.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowPwaGuideModal(false)}
              className="w-full py-2.5 rounded-full bg-[#36517D] text-white text-xs font-black"
            >
              Anladım, Kapat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
