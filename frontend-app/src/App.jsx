import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import Attendance from './pages/Attendance'
import Marks from './pages/Marks'
import Performance from './pages/Performance'
import Labs from './pages/Labs'
import Placement from './pages/Placement'
import Reports from './pages/Reports'
import Help from './pages/Help'
import Settings from './pages/Settings'
import StudentManagement from './pages/StudentManagement'
import StudentProfile from './pages/StudentProfile'
import Predictions from './pages/Predictions'
import WeakSubjects from './pages/WeakSubjects'
import Recommendations from './pages/Recommendations'

function App() {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Public Routes - No Layout */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* App Routes - With Layout (Navbar + Sidebar) */}
        <Route element={<Layout />}>
          <Route path="/dashboard"      element={<Dashboard />} />
          <Route path="/attendance"     element={<Attendance />} />
          <Route path="/marks"          element={<Marks />} />
          <Route path="/performance"    element={<Performance />} />
          <Route path="/labs"           element={<Labs />} />
          <Route path="/placement"      element={<Placement />} />
          <Route path="/reports"        element={<Reports />} />
          <Route path="/help"           element={<Help />} />
          <Route path="/settings"       element={<Settings />} />
          <Route path="/students"       element={<StudentManagement />} />
          <Route path="/student-profile"element={<StudentProfile />} />
          <Route path="/student-profile/:id" element={<StudentProfile />} />
          <Route path="/predictions"    element={<Predictions />} />
          <Route path="/weak-subjects"  element={<WeakSubjects />} />
          <Route path="/recommendations"element={<Recommendations />} />
        </Route>
      </Routes>
    </AnimatePresence>
  )
}


export default App
