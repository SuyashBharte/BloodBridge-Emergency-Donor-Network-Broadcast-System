import { useEffect, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

// MUI Icons
import CampaignIcon from '@mui/icons-material/Campaign';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import SendIcon from '@mui/icons-material/Send';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import HotelIcon from '@mui/icons-material/Hotel';
import RadarIcon from '@mui/icons-material/Radar';
import SmsIcon from '@mui/icons-material/Sms';
import HistoryIcon from '@mui/icons-material/History';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PeopleIcon from '@mui/icons-material/People';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'All'];
const urgencies = ['low', 'medium', 'high', 'critical'];
const channels = ['sms', 'email', 'push', 'all'];
const hospitals = ['City General Hospital', 'Apollo Medical Center', 'Metro Blood Bank', 'Sunrise Hospital', 'National Health Institute'];

export default function EmergencyBroadcast() {
  const { user } = useAuth();
  const [broadcasts, setBroadcasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    title: '', message: '', bloodType: 'O-', urgency: 'critical',
    hospital: hospitals[0], radius: 50, channel: 'all'
  });
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    api.get('/broadcast').then(res => setBroadcasts(res.data)).finally(() => setLoading(false));
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await api.post('/broadcast/send', form);
      setLastResult(res.data);
      setBroadcasts(prev => [res.data.broadcast, ...prev]);
      toast.success(`Broadcast sent to ${res.data.donorCount} donors!`);
      setForm(f => ({ ...f, title: '', message: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Broadcast failed');
    } finally { setSending(false); }
  };

  return (
    <div className="page-content">
      <div className="mb-6">
        <h1 className="page-title">
          <CampaignIcon style={{ fontSize: 32, verticalAlign: 'middle', marginRight: 8, color: 'var(--red-600)' }} />
          Emergency Broadcast
        </h1>
        <p className="page-subtitle">
          <WarningAmberIcon style={{ fontSize: 16, verticalAlign: 'middle', marginRight: 4 }} />
          Send instant alerts to compatible donors — real-time via Socket.io
        </p>
      </div>

      <div className="grid-2">
        {/* Broadcast Form */}
        <div>
          {lastResult && (
            <div style={{ background: 'linear-gradient(135deg, rgba(34,197,94,0.1), rgba(34,197,94,0.05))', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 14, padding: '20px 24px', marginBottom: 20 }}>
              <div style={{ fontWeight: 700, color: 'var(--success)', marginBottom: 6, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircleIcon style={{ fontSize: 20 }} /> Broadcast Sent Successfully!
              </div>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                Reached <strong style={{ color: '#fff' }}>{lastResult.donorCount}</strong> compatible donors via <strong style={{ color: '#fff' }}>{form.channel.toUpperCase()}</strong> channel
              </div>
            </div>
          )}

          {user?.role === 'admin' ? (
            <div className="card">
              <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <NotificationsActiveIcon style={{ fontSize: 20, color: 'var(--red-600)' }} />
              Send New Broadcast
            </h2>
            <form onSubmit={handleSend}>
              <div className="form-group">
                <label className="form-label">Broadcast Title</label>
                <input className="form-input" placeholder="e.g. URGENT: O- Blood Needed at City Hospital" value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea className="form-input" rows={4} placeholder="Describe the emergency situation and what is needed..."
                  value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                  style={{ resize: 'vertical' }} required></textarea>
              </div>
              <div className="grid-2" style={{ gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">
                    <BloodtypeIcon style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }} />
                    Blood Type Needed
                  </label>
                  <select className="form-input" value={form.bloodType} onChange={e => setForm({ ...form, bloodType: e.target.value })}>
                    {bloodTypes.map(bt => <option key={bt}>{bt}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">
                    <PriorityHighIcon style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }} />
                    Urgency Level
                  </label>
                  <select className="form-input" value={form.urgency} onChange={e => setForm({ ...form, urgency: e.target.value })}>
                    {urgencies.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">
                  <HotelIcon style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }} />
                  Hospital
                </label>
                <select className="form-input" value={form.hospital} onChange={e => setForm({ ...form, hospital: e.target.value })}>
                  {hospitals.map(h => <option key={h}>{h}</option>)}
                </select>
              </div>
              <div className="grid-2" style={{ gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">
                    <RadarIcon style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }} />
                    Search Radius: {form.radius} km
                  </label>
                  <input type="range" min={5} max={200} value={form.radius}
                    onChange={e => setForm({ ...form, radius: parseInt(e.target.value) })}
                    style={{ width: '100%', accentColor: 'var(--red-500)', cursor: 'pointer' }} />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    <SmsIcon style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }} />
                    Notification Channel
                  </label>
                  <select className="form-input" value={form.channel} onChange={e => setForm({ ...form, channel: e.target.value })}>
                    {channels.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <button className="btn btn-primary pulse-red" style={{ width: '100%', height: 54, fontSize: 16, letterSpacing:0.5, display:'flex', alignItems:'center', justifyContent:'center', gap:8 }} disabled={sending}>
                {sending
                  ? <><HourglassEmptyIcon style={{ fontSize: 20 }} /> Broadcasting to donors...</>
                  : <><SendIcon style={{ fontSize: 20 }} /> SEND EMERGENCY BROADCAST</>}
              </button>
            </form>
          </div>
          ) : (
            <div className="card empty-state" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div className="es-icon"><CampaignIcon style={{ fontSize: 48, color: 'var(--text-muted)' }} /></div>
              <h3>Broadcasts are Admin Only</h3>
              <p>Only administrators can send emergency alerts to the network.</p>
            </div>
          )}
        </div>

        {/* Broadcast History */}
        <div>
          <div className="card">
            <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <HistoryIcon style={{ fontSize: 20, color: 'var(--red-600)' }} />
              Broadcast History
            </h2>
            {loading ? <div className="spinner" /> : broadcasts.length === 0 ? (
              <div className="empty-state">
                <div className="es-icon"><CampaignIcon style={{ fontSize: 40 }} /></div>
                <p>No broadcasts yet</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 600, overflowY: 'auto' }}>
                {broadcasts.map(b => (
                  <div key={b._id} style={{ padding: '16px', background: 'var(--bg-glass)', borderRadius: 12, border: '1px solid var(--border)', position: 'relative' }}>
                    <div className="flex items-center gap-3" style={{ marginBottom: 8 }}>
                      <span className={`urgency-badge urgency-${b.urgency}`}>
                        <NotificationsActiveIcon style={{ fontSize: 12, verticalAlign: 'middle', marginRight: 3 }} />
                        {b.urgency}
                      </span>
                      {b.bloodType && <span className="blood-badge" style={{ fontSize: 12 }}>{b.bloodType}</span>}
                      <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)' }}>{new Date(b.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{b.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{b.message?.slice(0, 100)}{b.message?.length > 100 ? '...' : ''}</div>
                    {b.hospital && (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8, display:'flex', alignItems:'center', gap:6 }}>
                        <HotelIcon style={{ fontSize: 13 }} /> {b.hospital}
                        <SmsIcon style={{ fontSize: 13, marginLeft: 4 }} /> {b.channel}
                      </div>
                    )}
                    {b.targetDonors?.length > 0 && (
                      <div style={{ marginTop: 6, fontSize: 12, color: 'var(--success)', display:'flex', alignItems:'center', gap:4 }}>
                        <PeopleIcon style={{ fontSize: 14 }} /> {b.targetDonors.length} donors targeted
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
