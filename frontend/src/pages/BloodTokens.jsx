import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

// MUI Icons
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';

export default function BloodTokens() {
  const { user } = useAuth();
  const [tokens, setTokens] = useState([]);
  const [allTokens, setAllTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifyId, setVerifyId] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);

  useEffect(() => {
    const requests = [api.get('/tokens')];
    if (user?._id) requests.push(api.get(`/tokens/donor/${user._id}`));
    Promise.all(requests).then((results) => {
      setAllTokens(results[0].data);
      if (results[1]) setTokens(results[1].data);
    }).catch(() => {
      api.get('/tokens').then(r => setAllTokens(r.data));
    }).finally(() => setLoading(false));
  }, [user]);

  const handleVerify = async () => {
    if (!verifyId) return;
    try {
      const res = await api.get(`/tokens/verify/${verifyId}`);
      setVerifyResult(res.data);
    } catch {
      setVerifyResult({ valid: false, token: null });
    }
  };

  const displayTokens = user?.role === 'admin' ? allTokens : tokens;

  if (loading) return <div className="spinner" />;

  return (
    <div className="page-content">
      <div className="mb-6">
        <h1 className="page-title">
          <EmojiEventsIcon style={{ fontSize: 32, verticalAlign: 'middle', marginRight: 8, color: '#f57f17' }} />
          Blood Tokens
        </h1>
        <p className="page-subtitle">Donation verification certificates and digital badges</p>
      </div>

      {/* My stats */}
      {user && (
        <div className="grid-3 mb-6" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-icon"><EmojiEventsIcon style={{ fontSize: 28, color: 'var(--warning)' }} /></div>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>{user.tokens || 0}</div>
            <div className="stat-label">Token Points</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><WaterDropIcon style={{ fontSize: 28, color: 'var(--red-500)' }} /></div>
            <div className="stat-value">{user.totalDonations || 0}</div>
            <div className="stat-label">Total Donations</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><BloodtypeIcon style={{ fontSize: 28, color: 'var(--red-600)' }} /></div>
            <div className="stat-value" style={{ color: 'var(--red-400)' }}>{user.bloodType || '—'}</div>
            <div className="stat-label">Blood Type</div>
          </div>
        </div>
      )}

      {/* Verify Token */}
      <div className="card mb-6" style={{ marginBottom: 24 }}>
        <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SearchIcon style={{ fontSize: 24 }} /> Verify a Blood Token
        </h2>
        <div style={{ display: 'flex', gap: 12 }}>
          <input className="form-input" placeholder="Enter Token ID (e.g. BT-1234567890-ABC)" value={verifyId}
            onChange={e => setVerifyId(e.target.value)} style={{ flex: 1 }} />
          <button className="btn btn-primary" onClick={handleVerify}>Verify</button>
        </div>
        {verifyResult && (
          <div style={{ marginTop: 16, padding: '16px 20px', borderRadius: 12,
            background: verifyResult.valid ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
            border: `1px solid ${verifyResult.valid ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
            {verifyResult.valid ? (
              <div>
                <div style={{ fontWeight: 700, color: 'var(--success)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircleIcon style={{ fontSize: 20 }} /> Valid Token
                </div>
                <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  Donor: <strong style={{ color: '#fff' }}>{verifyResult.token?.donor?.name}</strong> |
                  Blood Type: <strong style={{ color: '#fff' }}>{verifyResult.token?.bloodType}</strong> |
                  Hospital: {verifyResult.token?.hospital}
                </div>
              </div>
            ) : (
              <div style={{ fontWeight: 700, color: 'var(--critical)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CancelIcon style={{ fontSize: 20 }} /> Invalid Token
              </div>
            )}
          </div>
        )}
      </div>

      {/* Token Cards */}
      <h2 className="section-title">{user?.role === 'admin' ? 'All Issued Tokens' : 'My Donation Certificates'}</h2>
      {displayTokens.length === 0 ? (
        <div className="empty-state card">
          <div className="es-icon"><EmojiEventsIcon style={{ fontSize: 40, color: '#f57f17' }} /></div>
          <h3>No tokens yet</h3>
          <p>Donation certificates will appear here after verified donations</p>
        </div>
      ) : (
        <div className="grid-2">
          {displayTokens.map(tk => (
            <div key={tk._id} className="token-card">
              <span className="tk-badge">
                <CheckCircleIcon style={{ fontSize: 12, verticalAlign: 'middle', marginRight: 2 }} /> VERIFIED
              </span>
              <div className="tk-id">#{tk.tokenId}</div>
              <div className="tk-title">
                <EmojiEventsIcon style={{ fontSize: 18, color: '#f57f17', verticalAlign: 'middle', marginRight: 6 }} /> 
                Blood Donation Certificate
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20, position: 'relative', zIndex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Donor</span>
                  <span style={{ fontWeight: 600 }}>{tk.donor?.name || 'You'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Blood Type</span>
                  <span className="blood-badge">{tk.bloodType}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Hospital</span>
                  <span style={{ fontWeight: 500 }}>{tk.hospital}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Date</span>
                  <span>{new Date(tk.donationDate || tk.createdAt).toLocaleDateString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Units</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><WaterDropIcon style={{ fontSize: 14 }} /> {tk.units} unit{tk.units > 1 ? 's' : ''}</span>
                </div>
              </div>
              <div style={{ marginTop: 20, padding: '10px', background: 'rgba(220,38,38,0.1)', borderRadius: 8, fontSize: 11, fontFamily: 'monospace', color: 'var(--red-300)', wordBreak: 'break-all', position: 'relative', zIndex: 1 }}>
                {tk.tokenId}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
