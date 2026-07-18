import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Topbar from '../components/common/Topbar';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/student/dashboard', label: 'Dashboard', icon: 'bi-speedometer2', end: true }],
  },
  {
    label: 'Learning',
    items: [
      { to: '/student/courses', label: 'My Courses', icon: 'bi-journal-bookmark' },
      { to: '/student/attendance', label: 'Attendance', icon: 'bi-calendar-check' },
      { to: '/student/materials', label: 'Study Materials', icon: 'bi-file-earmark-pdf' },
      { to: '/student/quizzes', label: 'Quizzes', icon: 'bi-patch-question' },
      { to: '/student/progress', label: 'My Progress', icon: 'bi-graph-up-arrow' },
      { to: '/student/timetable', label: 'Timetable', icon: 'bi-calendar-week' },
      { to: '/student/announcements', label: 'Announcements', icon: 'bi-megaphone' },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/student/profile', label: 'Profile', icon: 'bi-person-circle' }],
  },
];

const TITLES = {
  '/student/dashboard': 'Dashboard',
  '/student/courses': 'My Courses',
  '/student/attendance': 'Attendance',
  '/student/materials': 'Study Materials',
  '/student/quizzes': 'Quizzes',
  '/student/quizzes/results': 'Quiz Results',
  '/student/progress': 'My Progress',
  '/student/timetable': 'Timetable',
  '/student/announcements': 'Announcements',
  '/student/profile': 'Profile',
};

export default function StudentLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const title = TITLES[location.pathname] || 'AcademiaX';

  return (
    <div className="ax-shell">
      <Sidebar navGroups={NAV_GROUPS} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="ax-main">
        <Topbar title={title} onMenuClick={() => setSidebarOpen((o) => !o)} />
        <main className="ax-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
