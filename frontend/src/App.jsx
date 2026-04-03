import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { io } from 'socket.io-client';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import DonorsFinder from './pages/DonorsFinder';
import BloodRequests from './pages/BloodRequests';
import Inventory from './pages/Inventory';
import EmergencyBroadcast from './pages/EmergencyBroadcast';
import DonorMap from './pages/DonorMap';
import BloodTokens from './pages/BloodTokens';
import AdminUsers from './pages/AdminUsers';

// MUI Icons
import DashboardIcon from '@mui/icons-material/Dashboard';
import SearchIcon from '@mui/icons-material/Search';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import InventoryIcon from '@mui/icons-material/Inventory2';
import CampaignIcon from '@mui/icons-material/Campaign';
import MapIcon from '@mui/icons-material/Map';
import TokenIcon from '@mui/icons-material/Token';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import ExploreIcon from '@mui/icons-material/Explore';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LogoutIcon from '@mui/icons-material/Logout';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import CloseIcon from '@mui/icons-material/Close';
import MenuIcon from '@mui/icons-material/Menu';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard',          Icon: DashboardIcon,    path: '/dashboard', roles: ['admin', 'donor', 'hospital'] },
  { id: 'donors',    label: 'Donor Finder',        Icon: SearchIcon,       path: '/donors',    roles: ['admin', 'donor', 'hospital'] },
  { id: 'requests',  label: 'Blood Requests',      Icon: LocalHospitalIcon,path: '/requests',  roles: ['admin', 'donor', 'hospital'] },
  { id: 'inventory', label: 'Blood Inventory',     Icon: InventoryIcon,    path: '/inventory', roles: ['admin', 'donor', 'hospital'] },
  { id: 'broadcast', label: 'Emergency Broadcast', Icon: CampaignIcon,     path: '/broadcast', roles: ['admin', 'donor', 'hospital'] },
  { id: 'map',       label: 'Live Map',            Icon: MapIcon,          path: '/map',       roles: ['admin', 'donor', 'hospital'] },
  { id: 'tokens',    label: 'Blood Tokens',        Icon: TokenIcon,        path: '/tokens',    roles: ['admin', 'donor', 'hospital'] },
  { id: 'users',     label: 'User Management',     Icon: AdminPanelSettingsIcon, path: '/users', roles: ['admin'] },
];

function Sidebar({ currentPath, isOpen, setIsOpen }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleNav = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  const visibleNav = NAV_ITEMS.filter(item => item.roles.includes(user?.role || 'donor'));

  return (
    <>
      {isOpen && (
        <div 
          className="sidebar-overlay" 
          onClick={() => setIsOpen(false)} 
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 90 }} 
        />
      )}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} style={{ transition: 'transform 0.3s ease' }}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">
            <BloodtypeIcon style={{ fontSize: 28, color: '#e53935' }} />
          </div>
          <div className="logo-text">
            BloodBridge
            <span>Emergency Network</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section-label">
            <ExploreIcon style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }} />
            Main Navigation
          </div>
          {visibleNav.map(item => (
            <button
              key={item.id}
              className={`nav-item${currentPath === item.path ? ' active' : ''}`}
              onClick={() => handleNav(item.path)}
            >
              <span className="nav-icon">
                <item.Icon style={{ fontSize: 20 }} />
              </span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* User + Logout */}
        <div className="sidebar-footer">
          {user && (
            <div style={{ marginBottom: 10, padding: '12px 14px', background: 'linear-gradient(135deg,#fff9c4,#ffecb3)', borderRadius: 12, border: '2px solid var(--border-card)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="avatar" style={{ width: 36, height: 36, fontSize: 14 }}>
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--red-700)' }}>{user.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: 4 }}>
                    {user.role === 'admin'
                      ? <><AdminPanelSettingsIcon style={{ fontSize: 13 }} /> Admin</>
                      : <><BloodtypeIcon style={{ fontSize: 13 }} /> Donor</>}
                    {user.bloodType ? ` · ${user.bloodType}` : ''}
                  </div>
                </div>
              </div>
            </div>
          )}
          <button
            className="nav-item"
            onClick={() => { logout(); navigate('/auth'); }}
            style={{ color: 'var(--red-600)', fontWeight: 700 }}
          >
            <span className="nav-icon"><LogoutIcon style={{ fontSize: 20 }} /></span>
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

function AppLayout({ children }) {
  const location = useLocation();
  const [alert, setAlert] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pageLabel = NAV_ITEMS.find(n => n.path === location.pathname);
  const { user } = useAuth();

  useEffect(() => {
    const socket = io('http://localhost:5000', { transports: ['websocket', 'polling'] });
    if (user && user._id) {
       socket.emit('register_user', user._id);
    }
    socket.on('emergency_broadcast', (data) => {
      setAlert(data.broadcast);
      setTimeout(() => setAlert(null), 8000);
    });
    socket.on('notification_alert', (data) => {
      setAlert(data);
      setTimeout(() => setAlert(null), 8000);
    });
    socket.on('connect_error', () => {}); // suppress console errors if socket fails
    return () => socket.disconnect();
  }, [user]);

  return (
    <div className="app-layout">
      <Sidebar currentPath={location.pathname} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <div className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div className="topbar-title" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button 
               onClick={() => setIsSidebarOpen(true)} 
               style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
               className="mobile-only-btn"
            >
              <MenuIcon style={{ fontSize: 26, color: 'var(--red-700)' }} />
            </button>
            <style>{`
              .mobile-only-btn { display: none !important; }
              @media (max-width: 768px) { .mobile-only-btn { display: flex !important; } }
            `}</style>
            <div>
              {pageLabel && <pageLabel.Icon style={{ fontSize: 22, verticalAlign: 'middle', marginRight: 8 }} />}
              {pageLabel?.label || 'BloodBridge'}
            </div>
          </div>
          <div className="topbar-right">
            {/* Live indicator */}
            <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, fontWeight:700, color:'var(--success)', background:'var(--success-bg)', border:'2px solid #a5d6a7', padding:'5px 14px', borderRadius:20 }}>
              <FiberManualRecordIcon style={{ fontSize: 10, animation:'pulse-red 2s infinite' }} />
              Live
            </div>
            <div style={{ fontSize:13, color:'var(--text-muted)', fontWeight:500, display:'flex', alignItems:'center', gap:6 }} className="hide-on-mobile">
              <CalendarTodayIcon style={{ fontSize: 14 }} />
              {new Date().toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
            </div>
            <style>{`@media (max-width: 768px) { .hide-on-mobile { display: none !important; } }`}</style>
          </div>
        </header>

        {children}
      </div>

      {/* Real-time broadcast popup */}
      {alert && (
        <div className="broadcast-alert">
          <div className="ba-icon">
            <NotificationsActiveIcon style={{ fontSize: 28, color: '#e53935' }} />
          </div>
          <div className="ba-title">{alert.title}</div>
          <div className="ba-msg">{alert.message?.slice(0, 120)}</div>
          <button
            style={{ marginTop:10, fontSize:12, color:'var(--red-600)', background:'none', border:'none', cursor:'pointer', fontWeight:700, display:'flex', alignItems:'center', gap:4 }}
            onClick={() => setAlert(null)}
          >
            <CloseIcon style={{ fontSize: 14 }} /> Dismiss
          </button>
        </div>
      )}
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg-page)' }}>
      <div style={{ textAlign:'center' }}>
        <div className="spinner"></div>
        <p style={{ color:'var(--text-muted)', marginTop:12 }}>Loading BloodBridge...</p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/auth" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#fff',
            color: '#1a1a1a',
            border: '2px solid #ffd54f',
            borderRadius: 12,
            fontFamily: 'Inter, sans-serif',
            fontWeight: 600,
            boxShadow: '0 4px 20px rgba(229,57,53,0.15)'
          },
          success: { iconTheme: { primary: '#2e7d32', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#e53935', secondary: '#fff' } },
          duration: 3500
        }}
      />
      <Routes>
        <Route path="/auth"      element={<AuthPage />} />
        <Route path="/"          element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/donors"    element={<ProtectedRoute><AppLayout><DonorsFinder /></AppLayout></ProtectedRoute>} />
        <Route path="/requests"  element={<ProtectedRoute><AppLayout><BloodRequests /></AppLayout></ProtectedRoute>} />
        <Route path="/inventory" element={<ProtectedRoute><AppLayout><Inventory /></AppLayout></ProtectedRoute>} />
        <Route path="/broadcast" element={<ProtectedRoute><AppLayout><EmergencyBroadcast /></AppLayout></ProtectedRoute>} />
        <Route path="/map"       element={<ProtectedRoute><AppLayout><DonorMap /></AppLayout></ProtectedRoute>} />
        <Route path="/tokens"    element={<ProtectedRoute><AppLayout><BloodTokens /></AppLayout></ProtectedRoute>} />
        <Route path="/users"     element={<ProtectedRoute><AppLayout><AdminUsers /></AppLayout></ProtectedRoute>} />
        <Route path="*"          element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}
