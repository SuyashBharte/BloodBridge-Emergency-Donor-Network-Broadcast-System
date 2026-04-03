import { useState, useEffect } from 'react';
import { State, City } from 'country-state-city';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

// MUI Icons
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import LockIcon from '@mui/icons-material/Lock';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EmailIcon from '@mui/icons-material/Email';
import KeyIcon from '@mui/icons-material/Key';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PersonIcon from '@mui/icons-material/Person';
import TheaterComedyIcon from '@mui/icons-material/TheaterComedy';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import StarsIcon from '@mui/icons-material/Stars';
import VolunteerActivismIcon from '@mui/icons-material/VolunteerActivism';
import HealingIcon from '@mui/icons-material/Healing';
import FavoriteIcon from '@mui/icons-material/Favorite';
import PublicIcon from '@mui/icons-material/Public';

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@blooddonor.com', password: 'admin123', Icon: AdminPanelSettingsIcon },
  { role: 'Donor', email: 'donor1@example.com',   password: 'donor123', Icon: BloodtypeIcon },
];

export default function AuthPage() {
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [regData, setRegData] = useState({
    name: '', email: '', password: '', role: 'donor',
    bloodType: 'O+', phone: '', address: '', lat: 0, lng: 0
  });

  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  useEffect(() => {
    setStates(State.getStatesOfCountry('IN'));
  }, []);

  useEffect(() => {
    if (selectedState) {
      setCities(City.getCitiesOfState('IN', selectedState));
    } else {
      setCities([]);
    }
    setSelectedCity('');
  }, [selectedState]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(loginData.email, loginData.password);
      toast.success('Welcome back to BloodBridge!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Check credentials.');
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(regData);
      toast.success('Account created! Welcome to BloodBridge!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const fillDemo = (acc) => {
    setLoginData({ email: acc.email, password: acc.password });
    setTab('login');
    toast('Demo credentials filled — click Sign In!');
  };

  return (
    <div className="auth-page">
      {/* Floating blood drops decoration - replaced emojis with MUI Icons rendered via mapping/css could work, but lets just use inline styled SVGs via MUI */}
      <div style={{ position:'absolute', top:40, left:80, opacity:0.15, animation:'float 4s ease-in-out infinite', color: '#e53935' }}>
        <BloodtypeIcon style={{ fontSize: 60 }} />
      </div>
      <div style={{ position:'absolute', top:120, right:100, opacity:0.12, animation:'float 5s ease-in-out infinite 1s', color: '#e53935' }}>
        <HealingIcon style={{ fontSize: 50 }} />
      </div>
      <div style={{ position:'absolute', bottom:80, left:120, opacity:0.12, animation:'float 4.5s ease-in-out infinite 0.5s', color: '#e53935' }}>
        <FavoriteIcon style={{ fontSize: 56 }} />
      </div>
      <div style={{ position:'absolute', bottom:40, right:60, opacity:0.10, animation:'float 6s ease-in-out infinite 1.5s', color: '#e53935' }}>
        <VolunteerActivismIcon style={{ fontSize: 46 }} />
      </div>

      <div className="auth-box slide-up">
        {/* Logo */}
        <div className="auth-logo">
          <div className="logo-circle">
            <BloodtypeIcon style={{ fontSize: 32 }} />
          </div>
          <h1>BloodBridge</h1>
          <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <PublicIcon style={{ fontSize: 16 }} /> Emergency Donor Network & Broadcast System
          </p>
        </div>

        {/* Tabs */}
        <div className="auth-tabs">
          <button className={`auth-tab${tab==='login'?' active':''}`} onClick={() => setTab('login')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <LockIcon style={{ fontSize: 18 }} /> Sign In
          </button>
          <button className={`auth-tab${tab==='register'?' active':''}`} onClick={() => setTab('register')} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <PersonAddIcon style={{ fontSize: 18 }} /> Register
          </button>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <EmailIcon style={{ fontSize: 16 }} /> Email Address
              </label>
              <input
                className="form-input"
                type="email"
                placeholder="you@example.com"
                value={loginData.email}
                onChange={e => setLoginData({ ...loginData, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <KeyIcon style={{ fontSize: 16 }} /> Password
              </label>
              <input
                className="form-input"
                type="password"
                placeholder="Enter your password"
                value={loginData.password}
                onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                required
              />
            </div>
            <button
              className="btn btn-primary"
              style={{ width:'100%', height:48, fontSize:15, marginTop:4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              disabled={loading}
            >
              {loading ? <><HourglassEmptyIcon style={{ fontSize: 20 }} /> Signing in...</> : <><RocketLaunchIcon style={{ fontSize: 20 }} /> Sign In</>}
            </button>

            {/* Demo Accounts — clearly visible */}
            <div className="demo-box" style={{ marginTop: 18 }}>
              <div className="demo-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <PlayArrowIcon style={{ fontSize: 16 }} /> Quick Demo — Click to auto-fill:
              </div>
              {DEMO_ACCOUNTS.map(acc => (
                <div
                  key={acc.role}
                  className="demo-row"
                  onClick={() => fillDemo(acc)}
                  title={`Click to use ${acc.role} account`}
                >
                  <span style={{ fontSize: 18, display: 'flex', alignItems: 'center' }}>
                    <acc.Icon style={{ fontSize: 20 }} />
                  </span>
                  <span className="demo-role">{acc.role}</span>
                  <span className="demo-creds">{acc.email} / {acc.password}</span>
                  <span className="demo-btn">
                    <PlayArrowIcon style={{ fontSize: 14 }} /> USE
                  </span>
                </div>
              ))}
            </div>
          </form>

        ) : (
          <form onSubmit={handleRegister}>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <PersonIcon style={{ fontSize: 16 }} /> Full Name
                </label>
                <input className="form-input" placeholder="Your full name" value={regData.name}
                  onChange={e => setRegData({...regData, name:e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <TheaterComedyIcon style={{ fontSize: 16 }} /> Role
                </label>
                <select className="form-input" value={regData.role} onChange={e => setRegData({...regData, role:e.target.value})}>
                  <option value="donor">Donor</option>
                  <option value="hospital">Hospital</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <EmailIcon style={{ fontSize: 16 }} /> Email Address
              </label>
              <input className="form-input" type="email" placeholder="you@example.com" value={regData.email}
                onChange={e => setRegData({...regData, email:e.target.value})} required />
            </div>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <KeyIcon style={{ fontSize: 16 }} /> Password
                </label>
                <input className="form-input" type="password" placeholder="Min. 6 characters" value={regData.password}
                  onChange={e => setRegData({...regData, password:e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <BloodtypeIcon style={{ fontSize: 16 }} /> Blood Type
                </label>
                <select className="form-input" value={regData.bloodType} onChange={e => setRegData({...regData, bloodType:e.target.value})}>
                  {bloodTypes.map(bt => <option key={bt}>{bt}</option>)}
                </select>
              </div>
            </div>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <PhoneIcon style={{ fontSize: 16 }} /> Phone
                </label>
                <input className="form-input" placeholder="+91 98765 43210" value={regData.phone}
                  onChange={e => setRegData({...regData, phone:e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <LocationCityIcon style={{ fontSize: 16 }} /> State & City
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <select className="form-input" value={selectedState} onChange={e => setSelectedState(e.target.value)} required>
                    <option value="">State</option>
                    {states.map(s => <option key={s.isoCode} value={s.isoCode}>{s.name}</option>)}
                  </select>
                  <select className="form-input" value={selectedCity} onChange={e => {
                    setSelectedCity(e.target.value);
                    const city = cities.find(c => c.name === e.target.value);
                    if (city) {
                      setRegData({...regData, address: `${e.target.value}, ${State.getStateByCodeAndCountry(selectedState, 'IN').name}`, lat: parseFloat(city.latitude), lng: parseFloat(city.longitude)});
                    }
                  }} disabled={!selectedState} required>
                    <option value="">City</option>
                    {cities.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <button
              className="btn btn-primary"
              style={{ width:'100%', height:48, fontSize:15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              disabled={loading}
            >
              {loading ? <><HourglassEmptyIcon style={{ fontSize: 20 }} /> Creating account...</> : <><StarsIcon style={{ fontSize: 20 }} /> Create Account</>}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
