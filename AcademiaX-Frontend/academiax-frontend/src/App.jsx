import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import { ROLES, ROLE_HOME_ROUTE } from './utils/constants';

import ProtectedRoute from './routes/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import FacultyLayout from './layouts/FacultyLayout';
import StudentLayout from './layouts/StudentLayout';

import LoginPage from './pages/auth/LoginPage';
import NotFoundPage from './pages/NotFoundPage';

// Admin pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import StudentsPage from './pages/admin/StudentsPage';
import FacultyPage from './pages/admin/FacultyPage';
import DepartmentsPage from './pages/admin/DepartmentsPage';
import CoursesPage from './pages/admin/CoursesPage';
import AttendanceReportsPage from './pages/admin/AttendanceReportsPage';
import TimetablePage from './pages/admin/TimetablePage';
import AnnouncementsPage from './pages/admin/AnnouncementsPage';
import AdminProfilePage from './pages/admin/AdminProfilePage';

// Faculty pages
import FacultyDashboardPage from './pages/faculty/FacultyDashboardPage';
import MyCoursesPage from './pages/faculty/MyCoursesPage';
import MyStudentsPage from './pages/faculty/MyStudentsPage';
import MarkAttendancePage from './pages/faculty/MarkAttendancePage';
import FacultyMaterialsPage from './pages/faculty/FacultyMaterialsPage';
import FacultyQuizzesPage from './pages/faculty/FacultyQuizzesPage';
import CreateQuizPage from './pages/faculty/CreateQuizPage';
import QuizResultsPage from './pages/faculty/QuizResultsPage';
import StudentProgressPage from './pages/faculty/StudentProgressPage';
import FacultyTimetablePage from './pages/faculty/FacultyTimetablePage';
import FacultyProfilePage from './pages/faculty/FacultyProfilePage';

// Student pages
import StudentDashboardPage from './pages/student/StudentDashboardPage';
import StudentCoursesPage from './pages/student/StudentCoursesPage';
import StudentAttendancePage from './pages/student/StudentAttendancePage';
import StudentMaterialsPage from './pages/student/StudentMaterialsPage';
import StudentQuizzesPage from './pages/student/StudentQuizzesPage';
import QuizAttemptPage from './pages/student/QuizAttemptPage';
import StudentQuizResultsPage from './pages/student/StudentQuizResultsPage';
import StudentProgressSelfPage from './pages/student/StudentProgressSelfPage';
import StudentTimetablePage from './pages/student/StudentTimetablePage';
import StudentProfilePage from './pages/student/StudentProfilePage';
import StudentAnnouncementsPage from './pages/student/StudentAnnouncementsPage';

function RootRedirect() {
  const { isAuthenticated, isBootstrapping, user } = useAuth();
  if (isBootstrapping) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME_ROUTE[user.role] || '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Admin */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/students" element={<StudentsPage />} />
            <Route path="/admin/faculty" element={<FacultyPage />} />
            <Route path="/admin/departments" element={<DepartmentsPage />} />
            <Route path="/admin/courses" element={<CoursesPage />} />
            <Route path="/admin/attendance" element={<AttendanceReportsPage />} />
            <Route path="/admin/timetable" element={<TimetablePage />} />
            <Route path="/admin/announcements" element={<AnnouncementsPage />} />
            <Route path="/admin/profile" element={<AdminProfilePage />} />
          </Route>
        </Route>

        {/* Faculty */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.FACULTY]} />}>
          <Route element={<FacultyLayout />}>
            <Route path="/faculty/dashboard" element={<FacultyDashboardPage />} />
            <Route path="/faculty/courses" element={<MyCoursesPage />} />
            <Route path="/faculty/students" element={<MyStudentsPage />} />
            <Route path="/faculty/students/:studentId/progress" element={<StudentProgressPage />} />
            <Route path="/faculty/attendance" element={<MarkAttendancePage />} />
            <Route path="/faculty/materials" element={<FacultyMaterialsPage />} />
            <Route path="/faculty/quizzes" element={<FacultyQuizzesPage />} />
            <Route path="/faculty/quizzes/create" element={<CreateQuizPage />} />
            <Route path="/faculty/quizzes/:quizId/results" element={<QuizResultsPage />} />
            <Route path="/faculty/timetable" element={<FacultyTimetablePage />} />
            <Route path="/faculty/profile" element={<FacultyProfilePage />} />
          </Route>
        </Route>

        {/* Student */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]} />}>
          <Route element={<StudentLayout />}>
            <Route path="/student/dashboard" element={<StudentDashboardPage />} />
            <Route path="/student/courses" element={<StudentCoursesPage />} />
            <Route path="/student/attendance" element={<StudentAttendancePage />} />
            <Route path="/student/materials" element={<StudentMaterialsPage />} />
            <Route path="/student/quizzes" element={<StudentQuizzesPage />} />
            <Route path="/student/quizzes/:quizId/attempt" element={<QuizAttemptPage />} />
            <Route path="/student/quizzes/results" element={<StudentQuizResultsPage />} />
            <Route path="/student/progress" element={<StudentProgressSelfPage />} />
            <Route path="/student/timetable" element={<StudentTimetablePage />} />
            <Route path="/student/announcements" element={<StudentAnnouncementsPage />} />
            <Route path="/student/profile" element={<StudentProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <ToastContainer position="top-right" autoClose={3500} hideProgressBar theme="light" />
    </AuthProvider>
  );
}
