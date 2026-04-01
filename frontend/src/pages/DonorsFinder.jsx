import { useEffect, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';

// MUI Icons
import SearchIcon from '@mui/icons-material/Search';
import BiotechIcon from '@mui/icons-material/Biotech';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PeopleIcon from '@mui/icons-material/People';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import PhoneIcon from '@mui/icons-material/Phone';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';

const bloodTypes = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function DonorsFinder() {
  const [donors, setDonors] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBT, setSelectedBT] = useState('All');
  const [showAvailable, setShowAvailable] = useState(false);

  useEffect(() => {
    api.get('/donors').then(res => {
      setDonors(res.data);
      setFiltered(res.data);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let list = donors;
    if (selectedBT !== 'All') list = list.filter(d => d.bloodType === selectedBT);
    if (showAvailable) list = list.filter(d => d.isAvailable);
    if (search) list = list.filter(d =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.address?.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(list);
  }, [donors, selectedBT, showAvailable, search]);

  const toggleAvailability = async (donor) => {
    try {
      const res = await api.patch(`/donors/${donor._id}/availability`, { isAvailable: !donor.isAvailable });
      setDonors(prev => prev.map(d => d._id === donor._id ? res.data : d));
      toast.success(`Marked as ${res.data.isAvailable ? 'available' : 'unavailable'}`);
    } catch { toast.error('Failed to update'); }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="page-content">
      <div className="mb-6">
        <h1 className="page-title">
          <SearchIcon style={{ fontSize: 32, verticalAlign: 'middle', marginRight: 8, color: 'var(--red-600)' }} />
          Donor Finder
        </h1>
        <p className="page-subtitle">
          <BiotechIcon style={{ fontSize: 16, verticalAlign: 'middle', marginRight: 4 }} />
          Search and filter registered blood donors in real-time
        </p>
      </div>

      {/* Stats row */}
      <div className="grid-3 mb-6">
        <div className="stat-card">
          <div className="stat-icon"><BloodtypeIcon style={{ fontSize: 28, color: 'var(--red-600)' }} /></div>
          <div className="stat-value">{donors.length}</div>
          <div className="stat-label">Total Donors</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><CheckCircleIcon style={{ fontSize: 28, color: 'var(--success)' }} /></div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{donors.filter(d => d.isAvailable).length}</div>
          <div className="stat-label">Available</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><SearchIcon style={{ fontSize: 28, color: 'var(--info)' }} /></div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>{filtered.length}</div>
          <div className="stat-label">Showing</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6" style={{ marginBottom: 20 }}>
        <div className="flex gap-3 flex-wrap" style={{ flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <div className="search-wrap" style={{ flex: 1, minWidth: 240 }}>
            <span className="search-icon"><SearchIcon style={{ fontSize: 18 }} /></span>
            <input className="form-input search-input" placeholder="Search by name or location..." value={search}
              onChange={e => setSearch(e.target.value)} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14, color: 'var(--text-secondary)' }}>
            <input type="checkbox" checked={showAvailable} onChange={e => setShowAvailable(e.target.checked)}
              style={{ accentColor: 'var(--red-500)' }} />
            Available Only
          </label>
        </div>
        <div className="chips-row" style={{ marginTop: 12, marginBottom: 0 }}>
          {bloodTypes.map(bt => (
            <button key={bt} className={`chip${selectedBT === bt ? ' active' : ''}`} onClick={() => setSelectedBT(bt)}>
              {bt !== 'All' && <BloodtypeIcon style={{ fontSize: 13, verticalAlign: 'middle', marginRight: 3 }} />}
              {bt}
            </button>
          ))}
        </div>
      </div>

      {/* Donor Grid */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="es-icon"><PeopleIcon style={{ fontSize: 40 }} /></div>
          <h3>No donors found</h3>
          <p>Try adjusting your search filters</p>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map(donor => (
            <div key={donor._id} className="donor-card slide-up">
              <div className="dc-header">
                <div className="avatar avatar-lg" style={{ background: `hsl(${donor.bloodType?.charCodeAt(0) * 20}, 70%, 45%)` }}>
                  {donor.name?.charAt(0)}
                </div>
                <div className="dc-info">
                  <div className="name">{donor.name}</div>
                  <div className="location">
                    <LocationOnIcon style={{ fontSize: 13, verticalAlign: 'middle', marginRight: 2 }} />
                    {donor.address || 'No location'}
                  </div>
                </div>
                <span className="blood-badge" style={{ marginLeft: 'auto' }}>{donor.bloodType}</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                <span style={{ fontSize: 12, color: 'var(--red-700)', background: '#ffecec', border:'1px solid #ffcdd2', borderRadius: 8, padding: '4px 10px', fontWeight:600, display:'flex', alignItems:'center', gap:4 }}>
                  <MonitorHeartIcon style={{ fontSize: 13 }} /> {donor.totalDonations || 0} donations
                </span>
                <span style={{ fontSize: 12, color: '#f57f17', background: '#fff8e1', border:'1px solid #ffe082', borderRadius: 8, padding: '4px 10px', fontWeight:600, display:'flex', alignItems:'center', gap:4 }}>
                  <EmojiEventsIcon style={{ fontSize: 13 }} /> {donor.tokens || 0} tokens
                </span>
              </div>
              {donor.lastDonationDate && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  Last donation: {new Date(donor.lastDonationDate).toLocaleDateString()}
                </div>
              )}
              <div className="dc-footer">
                <span style={{ fontSize: 13, display:'flex', alignItems:'center', gap:6 }}>
                  <FiberManualRecordIcon style={{ fontSize: 10, color: donor.isAvailable ? 'var(--success)' : 'var(--critical)' }} />
                  {donor.isAvailable ? 'Available' : 'Unavailable'}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {donor.phone && (
                    <a href={`tel:${donor.phone}`} className="btn btn-ghost btn-sm">
                      <PhoneIcon style={{ fontSize: 16 }} />
                    </a>
                  )}
                  <button className="btn btn-outline btn-sm" onClick={() => toggleAvailability(donor)}>
                    {donor.isAvailable ? 'Mark Busy' : 'Mark Available'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
