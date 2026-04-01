import { useEffect, useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

// MUI Icons
import InventoryIcon from '@mui/icons-material/Inventory2';
import WarningIcon from '@mui/icons-material/Warning';
import HotelIcon from '@mui/icons-material/Hotel';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import UpdateIcon from '@mui/icons-material/Update';

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const hospitals = ['City General Hospital', 'Apollo Medical Center', 'Metro Blood Bank', 'Sunrise Hospital', 'National Health Institute'];

const LEVEL_COLOR = (units, min = 5) => {
  if (units === 0) return 'var(--critical)';
  if (units <= min) return 'var(--warning)';
  return 'var(--success)';
};

const BAR_CLASS = (units, min = 5) => {
  if (units === 0 || units <= min / 2) return 'inv-bar inv-bar-critical';
  if (units <= min) return 'inv-bar inv-bar-low';
  return 'inv-bar inv-bar-ok';
};

export default function Inventory() {
  const { user } = useAuth();
  const [inventory, setInventory] = useState([]);
  const [summary, setSummary] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpdate, setShowUpdate] = useState(false);
  const [updateForm, setUpdateForm] = useState({ hospital: hospitals[0], bloodType: 'O+', units: 0 });
  const [selectedHospital, setSelectedHospital] = useState('All');

  const loadData = async () => {
    try {
      const [inv, sum, ale] = await Promise.all([
        api.get('/inventory'),
        api.get('/inventory/summary'),
        api.get('/inventory/alerts')
      ]);
      setInventory(inv.data);
      setSummary(sum.data);
      setAlerts(ale.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/inventory/update', updateForm);
      toast.success('Inventory updated!');
      setShowUpdate(false);
      loadData();
    } catch { toast.error('Failed to update'); }
  };

  const hospitalList = ['All', ...hospitals];
  const filteredInv = selectedHospital === 'All' ? inventory : inventory.filter(i => i.hospital === selectedHospital);

  if (loading) return <div className="spinner" />;

  return (
    <div className="page-content">
      <div className="flex items-center justify-between mb-6" style={{ marginBottom: 24 }}>
        <div>
          <h1 className="page-title">
            <InventoryIcon style={{ fontSize: 32, verticalAlign: 'middle', marginRight: 8, color: 'var(--red-600)' }} />
            Blood Inventory
          </h1>
          <p className="page-subtitle">Real-time hospital blood bank levels</p>
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => setShowUpdate(true)} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <AddCircleOutlineIcon style={{ fontSize: 20 }} /> Update Stock
          </button>
        )}
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div style={{ background: 'linear-gradient(135deg,#ffebee,#fff3e0)', border: '2px solid #ef9a9a', borderRadius: 14, padding: '16px 20px', marginBottom: 24 }}>
          <div style={{ fontWeight: 800, color: 'var(--red-700)', marginBottom: 8, fontSize:15, display: 'flex', alignItems: 'center', gap: 6 }}>
            <WarningIcon style={{ fontSize: 20 }} /> 
            Low Stock Alerts ({alerts.length} blood types need restocking!)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {alerts.map(a => (
              <span key={a._id} style={{ fontSize: 13, background: '#ffcdd2', padding: '5px 12px', borderRadius: 20, border: '1.5px solid #ef9a9a', color: 'var(--red-700)', fontWeight:700, display: 'flex', alignItems: 'center', gap: 4 }}>
                <HotelIcon style={{ fontSize: 14 }} /> {a.hospital} — {a.bloodType}: {a.units}u
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Summary by blood type */}
      <div className="card mb-6" style={{ marginBottom: 24 }}>
        <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BloodtypeIcon style={{ fontSize: 24, color: 'var(--red-600)' }} /> Network-Wide Summary
        </h2>
        <div className="grid-4">
          {summary.map(s => (
            <div key={s._id} style={{ padding: '16px', background: 'var(--bg-glass)', borderRadius: 12, border: '1px solid var(--border)', textAlign: 'center' }}>
              <div className="blood-badge" style={{ fontSize: 16, padding: '6px 16px', marginBottom: 10, display: 'inline-block' }}>{s._id}</div>
              <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'Poppins', color: LEVEL_COLOR(s.totalUnits) }}>{s.totalUnits}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>units total</div>
              <div className="inv-bar-wrap" style={{ marginTop: 10 }}>
                <div className={BAR_CLASS(s.totalUnits, 20)} style={{ width: `${Math.min((s.totalUnits / 150) * 100, 100)}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hospital Filter */}
      <div className="chips-row">
        {hospitalList.map(h => (
          <button key={h} className={`chip${selectedHospital === h ? ' active' : ''}`} onClick={() => setSelectedHospital(h)}>
            {h !== 'All' && <HotelIcon style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }} />}
            {h}
          </button>
        ))}
      </div>

      {/* Per-hospital inventory */}
      {hospitals.filter(h => selectedHospital === 'All' || h === selectedHospital).map(hospital => {
        const hospInv = filteredInv.filter(i => i.hospital === hospital);
        if (hospInv.length === 0) return null;
        return (
          <div key={hospital} className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
              <HotelIcon style={{ fontSize: 20, color: 'var(--text-secondary)' }} /> {hospital}
            </h3>
            <div className="grid-4">
              {hospInv.sort((a, b) => a.bloodType.localeCompare(b.bloodType)).map(inv => (
                <div key={inv._id} style={{ padding: 14, background: 'var(--bg-glass)', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' }}>
                    <span className="blood-badge" style={{ fontSize: 13 }}>{inv.bloodType}</span>
                    <span style={{ fontWeight: 700, color: LEVEL_COLOR(inv.units, inv.minThreshold) }}>{inv.units}u</span>
                  </div>
                  <div className="inv-bar-wrap">
                    <div className={BAR_CLASS(inv.units, inv.minThreshold)} style={{ width: `${Math.min((inv.units / 30) * 100, 100)}%` }}></div>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 5 }}>Min: {inv.minThreshold}u</div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Update Modal */}
      {showUpdate && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowUpdate(false); }}>
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <UpdateIcon style={{ fontSize: 24, color: 'var(--red-600)' }} /> Update Inventory
              </h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowUpdate(false)}>
                <CloseIcon />
              </button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label className="form-label">Hospital</label>
                <select className="form-input" value={updateForm.hospital} onChange={e => setUpdateForm({ ...updateForm, hospital: e.target.value })}>
                  {hospitals.map(h => <option key={h}>{h}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Blood Type</label>
                <select className="form-input" value={updateForm.bloodType} onChange={e => setUpdateForm({ ...updateForm, bloodType: e.target.value })}>
                  {bloodTypes.map(bt => <option key={bt}>{bt}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Units Available</label>
                <input className="form-input" type="number" min={0} max={100} value={updateForm.units}
                  onChange={e => setUpdateForm({ ...updateForm, units: parseInt(e.target.value) })} required />
              </div>
              <button className="btn btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <CheckCircleIcon style={{ fontSize: 20 }} /> Update Stock
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
