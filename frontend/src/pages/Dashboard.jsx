import { useEffect, useState } from 'react';
import api from '../api/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// MUI Icons
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import FavoriteIcon from '@mui/icons-material/Favorite';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import CampaignIcon from '@mui/icons-material/Campaign';
import PersonIcon from '@mui/icons-material/Person';
import HotelIcon from '@mui/icons-material/Hotel';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import PushPinIcon from '@mui/icons-material/PushPin';
import DateRangeIcon from '@mui/icons-material/DateRange';
import BarChartIcon from '@mui/icons-material/BarChart';

const BLOOD_COLORS = {
  'A+':'#e53935','A-':'#f4511e','B+':'#fb8c00','B-':'#fdd835',
  'AB+':'#43a047','AB-':'#00897b','O+':'#1e88e5','O-':'#8e24aa'
};

function StatCard({ IconComp, value, label, color }) {
  return (
    <div className="stat-card">
      <span className="stat-icon"><IconComp style={{ fontSize: 28 }} /></span>
      <div className="stat-value" style={color ? { color } : {}}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const [donorStats, setDonorStats] = useState(null);
  const [reqStats, setReqStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [broadcasts, setBroadcasts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/donors/stats'),
      api.get('/requests/stats'),
      api.get('/requests?status=pending'),
      api.get('/broadcast')
    ]).then(([dR, rR, reqR, bR]) => {
      setDonorStats(dR.data);
      setReqStats(rR.data);
      setRequests(reqR.data.slice(0, 6));
      setBroadcasts(bR.data.slice(0, 4));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;

  const btData = (donorStats?.byBloodType || []).map(i => ({
    type: i._id, count: i.count, fill: BLOOD_COLORS[i._id] || '#e53935'
  }));

  return (
    <div className="page-content">
      {/* Header */}
      <div className="mb-6">
        <h1 className="page-title">
          <BarChartIcon style={{ fontSize: 32, verticalAlign: 'middle', marginRight: 8 }} />
          Dashboard Overview
        </h1>
        <p className="page-subtitle">
          Real-time blood donation network statistics across India
        </p>
      </div>

      {/* Stats */}
      <div className="grid-4 mb-6">
        <StatCard IconComp={PeopleIcon}       value={donorStats?.total || 0}      label="Total Donors" />
        <StatCard IconComp={CheckCircleIcon}  value={donorStats?.available || 0}  label="Available Now"       color="var(--success)" />
        <StatCard IconComp={LocalHospitalIcon}value={reqStats?.pending || 0}      label="Pending Requests"   color="var(--warning)" />
        <StatCard IconComp={FavoriteIcon}     value={reqStats?.fulfilled || 0}    label="Lives Saved"        color="var(--red-600)" />
      </div>

      {/* Charts + Broadcast */}
      <div className="grid-2 mb-6">
        {/* Blood Type Chart */}
        <div className="card">
          <h2 className="section-title">
            <BloodtypeIcon style={{ fontSize: 20, verticalAlign: 'middle', marginRight: 6, color: 'var(--red-600)' }} />
            Donors by Blood Type
          </h2>
          {btData.length === 0 ? (
            <div className="empty-state"><div className="es-icon"><BarChartIcon style={{ fontSize: 40 }} /></div><p>No donor data yet</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={btData} margin={{ top:0, right:0, bottom:0, left:-20 }}>
                <XAxis dataKey="type" tick={{ fill:'#8d6e63', fontSize:12, fontWeight:700 }} />
                <YAxis tick={{ fill:'#8d6e63', fontSize:12 }} />
                <Tooltip
                  contentStyle={{ background:'#fff', border:'2px solid #ffd54f', borderRadius:12, fontFamily:'Inter' }}
                  labelStyle={{ color:'var(--red-700)', fontWeight:700 }}
                />
                <Bar dataKey="count" radius={[8,8,0,0]}>
                  {btData.map((e,i) => <Cell key={i} fill={e.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent Broadcasts */}
        <div className="card">
          <h2 className="section-title">
            <CampaignIcon style={{ fontSize: 20, verticalAlign: 'middle', marginRight: 6, color: 'var(--red-600)' }} />
            Recent Broadcasts
          </h2>
          {broadcasts.length === 0 ? (
            <div className="empty-state"><div className="es-icon"><CampaignIcon style={{ fontSize: 40 }} /></div><p>No broadcasts yet</p></div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {broadcasts.map(b => (
                <div key={b._id} style={{ padding:'12px 14px', background:'linear-gradient(135deg,#fffde7,#fff3e0)', borderRadius:12, border:'2px solid #ffe082' }}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 }}>
                    <span style={{ fontWeight:700, fontSize:14, color:'var(--red-700)' }}>{b.title}</span>
                    <span className={`urgency-badge urgency-${b.urgency}`}>{b.urgency}</span>
                  </div>
                  <div style={{ fontSize:13, color:'var(--text-secondary)' }}>{b.message?.slice(0,80)}{b.message?.length>80?'...':''}</div>
                  <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:5, display:'flex', alignItems:'center', gap:6 }}>
                    <HotelIcon style={{ fontSize: 12 }} /> {b.hospital}
                    <DateRangeIcon style={{ fontSize: 12, marginLeft:4 }} /> {new Date(b.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pending Requests Table */}
      <div className="card">
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18 }}>
          <h2 className="section-title" style={{ marginBottom:0, display:'flex', alignItems:'center', gap:8 }}>
            <LocalHospitalIcon style={{ fontSize: 22, color: 'var(--red-600)' }} />
            Pending Blood Requests
          </h2>
          <span className="blood-badge">{reqStats?.pending || 0} Active</span>
        </div>
        {requests.length === 0 ? (
          <div className="empty-state">
            <div className="es-icon"><CheckCircleIcon style={{ fontSize: 40 }} /></div>
            <h3>All fulfilled!</h3>
            <p>No pending blood requests right now.</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th><PersonIcon style={{ fontSize:15, verticalAlign:'middle', marginRight:4 }} />Patient</th>
                  <th><BloodtypeIcon style={{ fontSize:15, verticalAlign:'middle', marginRight:4 }} />Blood Type</th>
                  <th><HotelIcon style={{ fontSize:15, verticalAlign:'middle', marginRight:4 }} />Hospital</th>
                  <th><WaterDropIcon style={{ fontSize:15, verticalAlign:'middle', marginRight:4 }} />Units</th>
                  <th><FlashOnIcon style={{ fontSize:15, verticalAlign:'middle', marginRight:4 }} />Urgency</th>
                  <th><PushPinIcon style={{ fontSize:15, verticalAlign:'middle', marginRight:4 }} />Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(r => (
                  <tr key={r._id}>
                    <td style={{ fontWeight:600 }}>{r.patientName}</td>
                    <td><span className="blood-badge">{r.bloodType}</span></td>
                    <td style={{ color:'var(--text-secondary)' }}>{r.hospital}</td>
                    <td style={{ fontWeight:700 }}>{r.units}</td>
                    <td><span className={`urgency-badge urgency-${r.urgency}`}>{r.urgency}</span></td>
                    <td><span className={`status-badge status-${r.status}`}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
