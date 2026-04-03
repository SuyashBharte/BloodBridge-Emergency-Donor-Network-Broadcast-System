import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import 'leaflet/dist/leaflet.css';
import { renderToString } from 'react-dom/server';

// MUI Icons
import MapIcon from '@mui/icons-material/Map';
import BloodtypeIcon from '@mui/icons-material/Bloodtype';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import PhoneIcon from '@mui/icons-material/Phone';
import HotelIcon from '@mui/icons-material/Hotel';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const bloodTypes = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const donorIcon = (bloodType) => L.divIcon({
  html: `<div style="background: linear-gradient(135deg,#dc2626,#b91c1c);color:#fff;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;border:2px solid #fff;box-shadow:0 2px 8px rgba(220,38,38,0.5)">${bloodType}</div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16]
});

const hospitalHtml = renderToString(<HotelIcon style={{ fontSize: 22, color: '#fff' }} />);

const hospitalIcon = L.divIcon({
  html: `<div style="background:#1e40af;color:#fff;border-radius:8px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.5)">${hospitalHtml}</div>`,
  className: '',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  popupAnchor: [0, -18]
});

export default function DonorMap() {
  const { user } = useAuth();
  const [donors, setDonors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selectedBT, setSelectedBT] = useState('All');
  const [showAvailable, setShowAvailable] = useState(false);
  const [radius, setRadius] = useState(10);
  const [loading, setLoading] = useState(true);

  const userLat = user?.location?.coordinates?.[1] || 20.5937;
  const userLng = user?.location?.coordinates?.[0] || 78.9629;

  useEffect(() => {
    setLoading(true);
    const uLat = user?.location?.coordinates?.[1] || 0;
    const uLng = user?.location?.coordinates?.[0] || 0;
    
    Promise.all([
      api.get(`/donors/nearby?lat=${uLat}&lng=${uLng}&radius=${radius}`),
      api.get('/requests?status=pending')
    ]).then(([d, r]) => {
      setDonors(d.data);
      setRequests(r.data);
    }).finally(() => setLoading(false));
  }, [radius, user]);

  const filtered = donors.filter(d => {
    if (selectedBT !== 'All' && d.bloodType !== selectedBT) return false;
    if (showAvailable && !d.isAvailable) return false;
    if (!d.location?.coordinates?.[0] && !d.location?.coordinates?.[1]) return false;
    return true;
  });

  return (
    <div className="page-content">
      <div className="mb-6">
        <h1 className="page-title">
          <MapIcon style={{ fontSize: 32, verticalAlign: 'middle', marginRight: 8, color: 'var(--red-600)' }} />
          Live Donor Map
        </h1>
        <p className="page-subtitle">Real-time geospatial view of donors and blood requests</p>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: '16px 20px' }}>
        <div className="flex gap-3" style={{ flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <div className="chips-row" style={{ marginBottom: 0, flex: 1 }}>
            {bloodTypes.map(bt => (
              <button key={bt} className={`chip${selectedBT === bt ? ' active' : ''}`} onClick={() => setSelectedBT(bt)}>
                {bt !== 'All' ? <BloodtypeIcon style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }} /> : ''}
                {bt}
              </button>
            ))}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
            <input type="checkbox" checked={showAvailable} onChange={e => setShowAvailable(e.target.checked)} style={{ accentColor: 'var(--red-500)' }} />
            Available only
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
            Radius: {radius}km
            <input type="range" min="1" max="100" value={radius} onChange={e => setRadius(e.target.value)} style={{ width: '100px', accentColor: 'var(--red-500)' }} />
          </label>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4 }}>
            <LocationOnIcon style={{ fontSize: 16 }} /> {filtered.length} donors shown
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="map-container" style={{ height: 500, marginBottom: 20 }}>
        {loading ? <div className="spinner" style={{ paddingTop: 60 }} /> : (
          <MapContainer
            center={[userLat, userLng]}
            zoom={userLat !== 20.5937 ? 11 : 5}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            {userLat !== 20.5937 && (
              <Circle center={[userLat, userLng]} radius={radius * 1000} pathOptions={{ color: 'var(--red-500)', fillColor: 'var(--red-500)', fillOpacity: 0.1 }} />
            )}

            {/* Donor markers */}
            {filtered.map(donor => {
              const [lng, lat] = donor.location?.coordinates || [0, 0];
              if (!lat && !lng) return null;
              return (
                <Marker key={donor._id} position={[lat, lng]} icon={donorIcon(donor.bloodType)}>
                  <Popup>
                    <div style={{ minWidth: 180, fontFamily: 'Inter, sans-serif' }}>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>{donor.name}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                        <BloodtypeIcon style={{ fontSize: 14 }} /> {donor.bloodType}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                        <LocationOnIcon style={{ fontSize: 14 }} /> {donor.address}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                        {donor.isAvailable 
                          ? <><CheckCircleIcon style={{ fontSize: 14, color: 'var(--success)' }} /> Available</> 
                          : <><CheckCircleIcon style={{ fontSize: 14, color: 'var(--text-muted)' }} /> Unavailable</>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                        <MonitorHeartIcon style={{ fontSize: 14 }} /> {donor.totalDonations} donations
                      </div>
                      {donor.phone && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                          <PhoneIcon style={{ fontSize: 14 }} /> {donor.phone}
                        </div>
                      )}
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {/* Hospital request markers */}
            {requests.map(req => (
              <Marker key={req._id} position={[req.lat || 19.076, req.lng || 72.877]} icon={hospitalIcon}>
                <Popup>
                  <div style={{ minWidth: 180, fontFamily: 'Inter, sans-serif' }}>
                    <div style={{ fontWeight: 700, color: '#dc2626', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <NotificationsActiveIcon style={{ fontSize: 16 }} /> BLOOD REQUEST
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                      <HotelIcon style={{ fontSize: 14 }} /> {req.hospital}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                      <BloodtypeIcon style={{ fontSize: 14 }} /> {req.bloodType} × {req.units} units
                    </div>
                    <div style={{ marginTop: 4 }}>Patient: {req.patientName}</div>
                    <div style={{ marginTop: 4 }}>Urgency: {req.urgency?.toUpperCase()}</div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}
      </div>

      {/* Legend */}
      <div className="card" style={{ padding: '16px 24px' }}>
        <div className="flex gap-4" style={{ flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <div style={{ width: 16, height: 16, borderRadius: '50%', background: 'var(--gradient-red)' }}></div>
            <span>Available Donor</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#64748b' }}></div>
            <span>Unavailable Donor</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <HotelIcon style={{ fontSize: 20, color: '#1e40af' }} />
            <span>Hospital / Blood Request</span>
          </div>
        </div>
      </div>
    </div>
  );
}
