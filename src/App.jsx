import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Login from './pages/Login'
import { useAuth } from './context/AuthContext'

// Student-monitoring workspace only. Legacy school-management modules are no
// longer part of the navigation or the routed application.
const StudentMonitoring = lazy(() => import('./pages/StudentMonitoring'))
const Students = lazy(() => import('./pages/Students'))
const StudentProfile = lazy(() => import('./pages/StudentProfile'))
const Attendance = lazy(() => import('./pages/Attendance'))
const Grades = lazy(() => import('./pages/Grades'))
const Documents = lazy(() => import('./pages/Documents'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Settings = lazy(() => import('./pages/Settings'))
const Profile = lazy(() => import('./pages/Profile'))

function PageLoader() {
  return <div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin w-8 h-8 rounded-full border-4 border-brand-100 border-t-brand-600" /></div>
}

function Protected({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <PageLoader />
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  const { isAuthenticated } = useAuth()
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={isAuthenticated ? <Navigate to="/monitoring" replace /> : <Login />} />
        <Route element={<Protected><Layout /></Protected>}>
          <Route path="/" element={<Navigate to="/monitoring" replace />} />
          <Route path="/monitoring" element={<StudentMonitoring />} />
          <Route path="/students" element={<Students />} />
          <Route path="/students/:id" element={<StudentProfile />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/grades" element={<Grades />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/monitoring" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
