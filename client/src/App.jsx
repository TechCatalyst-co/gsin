import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { RequireAuth, RequireStaff } from './components/ProtectedRoute';
import Masthead from './components/Masthead';
import Footer from './components/Footer';
import BreakingBar from './components/BreakingBar';
import BackToTop from './components/BackToTop';
import Home from './pages/Home';
import Landing from './pages/Landing';
import Topic, { Search } from './pages/Topic';
import Story from './pages/Story';
import Intelligence from './pages/Intelligence';
import Watchlist from './pages/Watchlist';
import About from './pages/About';
import Contact from './pages/Contact';
import BootScreen from './components/BootScreen';
import { RouteSeo } from './seo';
import { Research } from './pages/Topic';
import Saved from './pages/Saved';
import Register from './pages/Register';
import Login from './pages/Login';
import Account from './pages/Account';
import ChangePassword from './pages/ChangePassword';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import DeleteAccount from './pages/DeleteAccount';
import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminNewsroom from './pages/admin/AdminNewsroom';
import AdminModeration from './pages/admin/AdminModeration';
import AdminMembers from './pages/admin/AdminMembers';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RouteSeo />
        <a className="skip" href="#main">Skip to content</a>
        <BootScreen />
        <Masthead />
        <BreakingBar />
        <main id="main">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/news" element={<Home />} />
            <Route path="/welcome" element={<Navigate to="/" replace />} />
            <Route path="/newsroom" element={<Navigate to="/news" replace />} />
            <Route path="/topic/:slug" element={<Topic />} />
            <Route path="/research" element={<Research />} />
            <Route path="/story/:slug" element={<Story />} />
            <Route path="/search" element={<Search />} />
            <Route path="/intelligence" element={<Intelligence />} />
            <Route path="/intelligence/:date" element={<Intelligence />} />
            <Route path="/intelligence/:date/:type" element={<Intelligence />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/brief" element={<Navigate to="/intelligence" replace />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/delete-account" element={<DeleteAccount />} />
            <Route path="/saved" element={<RequireAuth><Saved /></RequireAuth>} />
            <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
            <Route path="/change-password" element={<RequireAuth><ChangePassword /></RequireAuth>} />
            <Route path="/admin" element={<RequireStaff><AdminLayout /></RequireStaff>}>
              <Route index element={<AdminOverview />} />
              <Route path="newsroom" element={<AdminNewsroom />} />
              <Route path="moderation" element={<AdminModeration />} />
              <Route path="members" element={<AdminMembers />} />
            </Route>
            {/* Legacy paths */}
            <Route path="/daily-brief" element={<Navigate to="/intelligence" replace />} />
            <Route path="/pricing" element={<Navigate to="/" replace />} />
            <Route path="/premium" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
        <BackToTop />
      </AuthProvider>
    </BrowserRouter>
  );
}
