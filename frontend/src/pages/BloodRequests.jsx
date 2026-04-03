import { useEffect, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { State, City } from 'country-state-city';

// MUI Icons
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import AddIcon from '@mui/icons-material/Add';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import HotelIcon from '@mui/icons-material/Hotel';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PhoneIcon from '@mui/icons-material/Phone';
import PeopleIcon from '@mui/icons-material/People';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const urgencies = ['low', 'medium', 'high', 'critical'];
const hospitals = ['City General Hospital', 'Apollo Medical Center', 'Metro Blood Bank', 'Sunrise Hospital', 'National Health Institute'];

export default function BloodRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({
    patientName: '', hospital: hospitals[0], bloodType: 'O+',
    units: 1, urgency: 'high', address: '', contactPhone: '', notes: '', lat: 0, lng: 0
  });
  const [submitting, setSubmitting] = useState(false);
  const [matchResult, setMatchResult] = useState(null);

  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  useEffect(() => { setStates(State.getStatesOfCountry('IN')); }, []);
  useEffect(() => {
    if (selectedState) setCities(City.getCitiesOfState('IN', selectedState));
    else setCities([]);
    setSelectedCity('');
  }, [selectedState]);

  const loadRequests = () => {
    setLoading(true);
    const params = filter !== 'all' ? `?status=${filter}` : '';
    api.get(`/requests${params}`).then(res => setRequests(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { loadRequests(); }, [filter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        lat: form.lat || user?.location?.coordinates?.[1] || 0,
        lng: form.lng || user?.location?.coordinates?.[0] || 0,
        radius: 10
      };
      const res = await api.post('/requests', payload);
      setMatchResult(res.data);
      toast.success(`Request created! Found ${res.data.matchedDonors?.length || 0} matching donors.`);
      loadRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create request');
    } finally { setSubmitting(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/requests/${id}`, { status });
      setRequests(prev => prev.map(r => r._id === id ? { ...r, status } : r));
      toast.success(`Status updated to ${status}`);
    } catch { toast.error('Failed to update'); }
  };

  const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  const sortedRequests = [...requests].sort((a, b) => (urgencyOrder[a.urgency] ?? 4) - (urgencyOrder[b.urgency] ?? 4));

  return (
    <div className="page-content">
      <div className="flex items-center justify-between mb-6" style={{ marginBottom: 24 }}>
        <div>
          <h1 className="page-title">
            <LocalHospitalIcon style={{ fontSize: 32, verticalAlign: 'middle', marginRight: 8, color: 'var(--red-600)' }} />
            Blood Requests
          </h1>
          <p className="page-subtitle">Manage and track all blood donation requests</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowModal(true); setMatchResult(null); }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <AddIcon style={{ fontSize: 20 }} /> New Request
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="auth-tabs" style={{ maxWidth: 400, marginBottom: 20 }}>
        {['all', 'pending', 'fulfilled', 'cancelled'].map(f => (
          <button key={f} className={`auth-tab${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}
            style={{ textTransform: 'capitalize' }}>{f}</button>
        ))}
      </div>

      {loading ? <div className="spinner" /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sortedRequests.length === 0 ? (
            <div className="empty-state card">
              <div className="es-icon"><BloodtypeIcon style={{ fontSize: 40, color: 'var(--red-500)' }} /></div>
              <h3>No requests found</h3>
              <p>Create a new blood request to get started</p>
            </div>
          ) : sortedRequests.map(r => (
            <div key={r._id} className="card" style={{ padding: 20 }}>
              <div className="flex items-center gap-3" style={{ flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
                <div className="blood-badge" style={{ fontSize: 18, padding: '6px 14px' }}>{r.bloodType}</div>
                <div>
                  <div style={{ fontWeight: 600 }}>{r.patientName}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <HotelIcon style={{ fontSize: 14 }} /> {r.hospital}
                  </div>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className={`urgency-badge urgency-${r.urgency}`}>
                    <WarningAmberIcon style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }} />
                    {r.urgency}
                  </span>
                  <span className={`status-badge status-${r.status}`}>{r.status}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 20, fontSize: 13, color: 'var(--text-secondary)', flexWrap: 'wrap', marginBottom: 14 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><WaterDropIcon style={{ fontSize: 14 }} /> {r.units} unit{r.units > 1 ? 's' : ''}</span>
                {r.address && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><LocationOnIcon style={{ fontSize: 14 }} /> {r.address}</span>}
                {r.contactPhone && <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><PhoneIcon style={{ fontSize: 14 }} /> {r.contactPhone}</span>}
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><PeopleIcon style={{ fontSize: 14 }} /> {r.matchedDonors?.length || 0} matched</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><CalendarTodayIcon style={{ fontSize: 14 }} /> {new Date(r.createdAt).toLocaleDateString()}</span>
              </div>

              {r.notes && <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, fontStyle: 'italic' }}>"{r.notes}"</div>}

              {r.status === 'pending' && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => updateStatus(r._id, 'fulfilled')} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CheckCircleIcon style={{ fontSize: 16 }} /> Mark Fulfilled
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => updateStatus(r._id, 'cancelled')} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <CancelIcon style={{ fontSize: 16 }} /> Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* New Request Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BloodtypeIcon style={{ fontSize: 24, color: 'var(--red-600)' }} />
                New Blood Request
              </h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <CloseIcon />
              </button>
            </div>

            {matchResult ? (
              <div>
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                  <div style={{ marginBottom: 16 }}>
                    <CheckCircleIcon style={{ fontSize: 64, color: 'var(--success)' }} />
                  </div>
                  <h3 style={{ fontWeight: 700, marginBottom: 8 }}>Request Created!</h3>
                  <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                    Found <strong style={{ color: 'var(--red-400)' }}>{matchResult.matchedDonors?.length || 0}</strong> compatible donors nearby
                  </div>
                </div>
                {matchResult.matchedDonors?.slice(0, 4).map(d => (
                  <div key={d._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                    <div className="avatar">{d.name?.charAt(0)}</div>
                    <div>
                      <div style={{ fontWeight: 500 }}>{d.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.address}</div>
                    </div>
                    <span className="blood-badge" style={{ marginLeft: 'auto' }}>{d.bloodType}</span>
                  </div>
                ))}
                <button className="btn btn-primary" style={{ width: '100%', marginTop: 20 }} onClick={() => setShowModal(false)}>Done</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Patient Name</label>
                    <input className="form-input" placeholder="Patient name" value={form.patientName}
                      onChange={e => setForm({ ...form, patientName: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Blood Type</label>
                    <select className="form-input" value={form.bloodType} onChange={e => setForm({ ...form, bloodType: e.target.value })}>
                      {bloodTypes.map(bt => <option key={bt}>{bt}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Hospital</label>
                  <select className="form-input" value={form.hospital} onChange={e => setForm({ ...form, hospital: e.target.value })}>
                    {hospitals.map(h => <option key={h}>{h}</option>)}
                  </select>
                </div>
                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Units Required</label>
                    <input className="form-input" type="number" min={1} max={20} value={form.units}
                      onChange={e => setForm({ ...form, units: parseInt(e.target.value) })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Urgency</label>
                    <select className="form-input" value={form.urgency} onChange={e => setForm({ ...form, urgency: e.target.value })}>
                      {urgencies.map(u => <option key={u} style={{ textTransform: 'capitalize' }}>{u}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid-2" style={{ gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Location (State & City)</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <select className="form-input" value={selectedState} onChange={e => setSelectedState(e.target.value)} required>
                        <option value="">State</option>
                        {states.map(s => <option key={s.isoCode} value={s.isoCode}>{s.name}</option>)}
                      </select>
                      <select className="form-input" value={selectedCity} onChange={e => {
                        setSelectedCity(e.target.value);
                        const cityObj = cities.find(c => c.name === e.target.value);
                        if (cityObj) {
                          setForm({
                            ...form,
                            address: `${e.target.value}, ${State.getStateByCodeAndCountry(selectedState, 'IN').name}`,
                            lat: parseFloat(cityObj.latitude),
                            lng: parseFloat(cityObj.longitude)
                          });
                        }
                      }} disabled={!selectedState} required>
                        <option value="">City</option>
                        {cities.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contact Phone</label>
                    <input className="form-input" placeholder="+91 98765 43210" value={form.contactPhone}
                      onChange={e => setForm({ ...form, contactPhone: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Additional Notes</label>
                  <textarea className="form-input" rows={3} placeholder="Any additional information..." value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })} style={{ resize: 'vertical' }}></textarea>
                </div>
                <button className="btn btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }} disabled={submitting}>
                  {submitting ? <><HourglassEmptyIcon style={{ fontSize: 18 }} /> Finding donors...</> : <><SearchIcon style={{ fontSize: 18 }} /> Create & Find Donors</>}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
