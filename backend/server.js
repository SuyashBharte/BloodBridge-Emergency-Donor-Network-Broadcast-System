const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PATCH', 'DELETE'] }
});

app.use(cors({ origin: '*' }));
app.use(express.json());

const JWT_SECRET = 'bloodbridge_secret_2024';

// ─────────────────────────────────────────
//  IN-MEMORY DATA STORE
// ─────────────────────────────────────────
let users = [];
let bloodRequests = [];
let inventory = [];
let broadcasts = [];
let bloodTokens = [];
let idCounter = 1;

const fs = require('fs');
const path = require('path');
const dataFilePath = path.join(__dirname, 'data.json');

function saveData() {
  try {
    const data = { users, bloodRequests, inventory, broadcasts, bloodTokens, idCounter };
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save data:', err);
  }
}

function loadData() {
  if (fs.existsSync(dataFilePath)) {
    try {
      const data = JSON.parse(fs.readFileSync(dataFilePath, 'utf-8'));
      users = data.users || [];
      bloodRequests = data.bloodRequests || [];
      inventory = data.inventory || [];
      broadcasts = data.broadcasts || [];
      bloodTokens = data.bloodTokens || [];
      idCounter = data.idCounter || 100;
      console.log('✅ Loaded data from data.json');
      return true;
    } catch (err) {
      console.error('Error reading data.json', err);
    }
  }
  return false;
}

const newId = () => String(idCounter++);

// ─── Seed Data ───────────────────────────
async function seedData() {
  const hash = async (p) => bcrypt.hash(p, 10);

  users = [
    { _id: '1', name: 'Admin User',      email: 'admin@blooddonor.com', password: await hash('admin123'), role: 'admin',    bloodType: 'O+', phone: '+919000000000', address: 'Mumbai, Maharashtra', isAvailable: false, totalDonations: 0,  tokens: 0,  location: { coordinates: [72.8777, 19.0760] }, createdAt: new Date() },
    { _id: '2', name: 'Arjun Sharma',    email: 'donor1@example.com',   password: await hash('donor123'), role: 'donor',    bloodType: 'O+', phone: '+919811111111', address: 'Mumbai, Maharashtra', isAvailable: true,  totalDonations: 5,  tokens: 50, location: { coordinates: [72.89, 19.09] },   lastDonationDate: null,               createdAt: new Date() },
    { _id: '3', name: 'Priya Patel',     email: 'donor2@example.com',   password: await hash('donor123'), role: 'donor',    bloodType: 'A+', phone: '+919822222222', address: 'Delhi, NCR',          isAvailable: true,  totalDonations: 3,  tokens: 30, location: { coordinates: [77.10, 28.70] },   lastDonationDate: null,               createdAt: new Date() },
    { _id: '4', name: 'Rahul Singh',     email: 'donor3@example.com',   password: await hash('donor123'), role: 'donor',    bloodType: 'B+', phone: '+919833333333', address: 'Bangalore, Karnataka',isAvailable: true,  totalDonations: 8,  tokens: 80, location: { coordinates: [77.59, 12.97] },   lastDonationDate: null,               createdAt: new Date() },
    { _id: '5', name: 'Anjali Mehta',    email: 'donor4@example.com',   password: await hash('donor123'), role: 'donor',    bloodType: 'AB+',phone: '+919844444444', address: 'Chennai, Tamil Nadu', isAvailable: false, totalDonations: 2,  tokens: 20, location: { coordinates: [80.27, 13.08] },   lastDonationDate: new Date(Date.now()-45*86400000), createdAt: new Date() },
    { _id: '6', name: 'Vikram Rao',      email: 'donor5@example.com',   password: await hash('donor123'), role: 'donor',    bloodType: 'O-', phone: '+919855555555', address: 'Hyderabad, Telangana', isAvailable: true,  totalDonations: 12, tokens: 120,location: { coordinates: [78.48, 17.38] },   lastDonationDate: null,               createdAt: new Date() },
    { _id: '7', name: 'Sonia Gupta',     email: 'donor6@example.com',   password: await hash('donor123'), role: 'donor',    bloodType: 'A-', phone: '+919866666666', address: 'Kolkata, West Bengal', isAvailable: true,  totalDonations: 4,  tokens: 40, location: { coordinates: [88.36, 22.57] },   lastDonationDate: null,               createdAt: new Date() },
    { _id: '8', name: 'Deepak Kumar',    email: 'donor7@example.com',   password: await hash('donor123'), role: 'donor',    bloodType: 'B-', phone: '+919877777777', address: 'Pune, Maharashtra',   isAvailable: true,  totalDonations: 6,  tokens: 60, location: { coordinates: [73.85, 18.52] },   lastDonationDate: null,               createdAt: new Date() },
    { _id: '9', name: 'Kavita Joshi',    email: 'donor8@example.com',   password: await hash('donor123'), role: 'donor',    bloodType: 'AB-',phone: '+919888888888', address: 'Ahmedabad, Gujarat',  isAvailable: true,  totalDonations: 1,  tokens: 10, location: { coordinates: [72.57, 23.02] },   lastDonationDate: null,               createdAt: new Date() },
    { _id:'10', name: 'Meera Pillai',    email: 'donor9@example.com',   password: await hash('donor123'), role: 'donor',    bloodType: 'O+', phone: '+919899999999', address: 'Kochi, Kerala',       isAvailable: true,  totalDonations: 9,  tokens: 90, location: { coordinates: [76.26, 9.93] },    lastDonationDate: null,               createdAt: new Date() },
    { _id:'11', name: 'Suresh Verma',    email: 'donor10@example.com',  password: await hash('donor123'), role: 'donor',    bloodType: 'A+', phone: '+919810101010', address: 'Jaipur, Rajasthan',   isAvailable: true,  totalDonations: 7,  tokens: 70, location: { coordinates: [75.78, 26.91] },   lastDonationDate: null,               createdAt: new Date() },
    { _id:'12', name: 'Lakshmi Iyer',    email: 'donor11@example.com',  password: await hash('donor123'), role: 'donor',    bloodType: 'B+', phone: '+919811011011', address: 'Coimbatore, TN',      isAvailable: false, totalDonations: 3,  tokens: 30, location: { coordinates: [76.96, 11.00] },   lastDonationDate: new Date(Date.now()-30*86400000), createdAt: new Date() },
  ];
  idCounter = 100;

  bloodRequests = [
    { _id: newId(), patientName: 'Raj Kumar',    hospital: 'City General Hospital', bloodType: 'O-', units: 3, urgency: 'critical', status: 'pending',   address: 'Mumbai',    contactPhone: '+919876543210', notes: 'Accident trauma patient',           matchedDonors: ['6'],       createdAt: new Date(Date.now()-2*3600000) },
    { _id: newId(), patientName: 'Sunita Devi',  hospital: 'Apollo Medical Center', bloodType: 'A+', units: 2, urgency: 'high',     status: 'pending',   address: 'Delhi',     contactPhone: '+919876543211', notes: 'Surgery scheduled tomorrow',         matchedDonors: ['2','11'],  createdAt: new Date(Date.now()-5*3600000) },
    { _id: newId(), patientName: 'Ravi Shah',    hospital: 'Metro Blood Bank',      bloodType: 'B+', units: 4, urgency: 'medium',   status: 'pending',   address: 'Bangalore', contactPhone: '+919876543212', notes: '',                                   matchedDonors: ['4','12'],  createdAt: new Date(Date.now()-8*3600000) },
    { _id: newId(), patientName: 'Meena Iyer',   hospital: 'Sunrise Hospital',      bloodType: 'AB+',units: 1, urgency: 'low',      status: 'fulfilled', address: 'Chennai',   contactPhone: '+919876543213', notes: 'Elective procedure',                 matchedDonors: ['5'],       createdAt: new Date(Date.now()-24*3600000) },
    { _id: newId(), patientName: 'Kareem Ahmed', hospital: 'National Health Inst.', bloodType: 'O+', units: 5, urgency: 'critical', status: 'pending',   address: 'Hyderabad', contactPhone: '+919876543214', notes: 'Multiple unit transfusion required', matchedDonors: ['2','10'],  createdAt: new Date(Date.now()-1*3600000) },
  ];

  const bTypes = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
  const hospitals = ['City General Hospital','Apollo Medical Center','Metro Blood Bank','Sunrise Hospital','National Health Institute'];
  inventory = [];
  for (const h of hospitals) {
    for (const bt of bTypes) {
      inventory.push({ _id: newId(), hospital: h, bloodType: bt, units: Math.floor(Math.random()*25)+1, minThreshold: 5, lastUpdated: new Date() });
    }
  }

  broadcasts = [
    { _id: newId(), title: '🚨 URGENT: O- Blood Needed',   message: 'Patient at City General Hospital requires O- blood urgently. Road accident victim. Please respond if available.', bloodType: 'O-', urgency: 'critical', hospital: 'City General Hospital', channel: 'all', targetDonors: ['6'], status: 'sent', createdAt: new Date(Date.now()-1*3600000) },
    { _id: newId(), title: '⚠️ A+ Donors Required',         message: 'Multiple patients require A+ blood at Apollo Medical Center this week. Your donation can save lives.', bloodType: 'A+', urgency: 'high',     hospital: 'Apollo Medical Center', channel: 'push', targetDonors: ['2','3','11'], status: 'sent', createdAt: new Date(Date.now()-6*3600000) },
    { _id: newId(), title: '📢 General Donation Drive',     message: 'Monthly blood donation camp at Metro Blood Bank. All blood types needed. Refreshments provided.', bloodType: 'All',urgency: 'low',      hospital: 'Metro Blood Bank',      channel: 'email',targetDonors: [], status: 'sent', createdAt: new Date(Date.now()-24*3600000) },
  ];

  bloodTokens = [
    { _id: newId(), tokenId: 'BT-001-ARJUN2024', donor: { _id:'2', name:'Arjun Sharma', bloodType:'O+' }, hospital: 'City General Hospital', bloodType: 'O+', units:1, isValid:true, donationDate: new Date(Date.now()-90*86400000), createdAt: new Date(Date.now()-90*86400000) },
    { _id: newId(), tokenId: 'BT-002-VIKRAM2024', donor: { _id:'6', name:'Vikram Rao',   bloodType:'O-' }, hospital: 'Apollo Medical Center', bloodType: 'O-', units:1, isValid:true, donationDate: new Date(Date.now()-60*86400000), createdAt: new Date(Date.now()-60*86400000) },
    { _id: newId(), tokenId: 'BT-003-DEEPAK2024', donor: { _id:'8', name:'Deepak Kumar', bloodType:'B-' }, hospital: 'Metro Blood Bank',      bloodType: 'B-', units:2, isValid:true, donationDate: new Date(Date.now()-45*86400000), createdAt: new Date(Date.now()-45*86400000) },
  ];

  console.log('✅ In-memory data seeded');
}

// ─────────────────────────────────────────
//  AUTH MIDDLEWARE
// ─────────────────────────────────────────
const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token' });
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = users.find(u => u._id === decoded.id);
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch { res.status(401).json({ message: 'Invalid token' }); }
};

const safeUser = (u, reqUser) => {
  const res = { ...u, password: undefined };
  if (!reqUser || reqUser.role !== 'admin') {
    if (res.phone && res.phone.length > 4) {
      res.phone = res.phone.substring(0, 3) + '****' + res.phone.substring(res.phone.length - 4);
    } else {
      res.phone = 'Hidden';
    }
  }
  return res;
};

function getDistance(lat1, lon1, lat2, lon2) {
  const p = 0.017453292519943295;
  const c = Math.cos;
  const a = 0.5 - c((lat2 - lat1) * p)/2 + c(lat1 * p) * c(lat2 * p) * (1 - c((lon2 - lon1) * p))/2;
  return 12742 * Math.asin(Math.sqrt(a));
}


// ─────────────────────────────────────────
//  AUTH ROUTES
// ─────────────────────────────────────────
let otps = {};

app.post('/api/auth/otp/send', (req, res) => {
  const { phone } = req.body;
  const user = users.find(u => u.phone === phone);
  if (!user) return res.status(404).json({ message: 'Phone number not registered' });
  const otp = '123456'; // Simulated static OTP
  otps[phone] = otp;
  console.log(`[SIMULATING SMS] Sending OTP ${otp} to ${phone}`);
  res.json({ message: 'OTP sent successfully (Demo OTP: 123456)' });
});

app.post('/api/auth/otp/verify', (req, res) => {
  const { phone, otp } = req.body;
  if (otps[phone] !== otp) return res.status(401).json({ message: 'Invalid OTP' });
  const user = users.find(u => u.phone === phone);
  delete otps[phone];
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: safeUser(user, user) });
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, bloodType, phone, address, lat, lng } = req.body;
    if (users.find(u => u.email === email)) return res.status(400).json({ message: 'Email already in use' });
    const hashed = await bcrypt.hash(password, 10);
    const user = { _id: newId(), name, email, password: hashed, role: role||'donor', bloodType, phone, address, isAvailable: true, totalDonations:0, tokens:0, location: { coordinates: [lng||0, lat||0] }, createdAt: new Date() };
    users.push(user);
    saveData();
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: safeUser(user, user) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = users.find(u => u.email?.toLowerCase() === email?.toLowerCase());
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: safeUser(user, user) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/auth/me', authMiddleware, (req, res) => res.json(safeUser(req.user, req.user)));

// ─────────────────────────────────────────
//  ADMIN USERS ROUTES
// ─────────────────────────────────────────
app.get('/api/admin/users', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  res.json(users);
});

app.patch('/api/admin/users/:id', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const u = users.find(u => u._id === req.params.id);
  if (!u) return res.status(404).json({ message: 'Not found' });
  Object.assign(u, req.body);
  saveData();
  res.json(u);
});

app.delete('/api/admin/users/:id', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const idx = users.findIndex(u => u._id === req.params.id);
  if (idx < 0) return res.status(404).json({ message: 'Not found' });
  users.splice(idx, 1);
  saveData();
  res.json({ message: 'Deleted' });
});

// ─────────────────────────────────────────
//  DONOR ROUTES
// ─────────────────────────────────────────
app.get('/api/donors', authMiddleware, (req, res) => {
  res.json(users.filter(u => u.role === 'donor').map(u => safeUser(u, req.user)));
});

app.get('/api/donors/stats', (req, res) => {
  const donors = users.filter(u => u.role === 'donor');
  const byBloodType = {};
  donors.forEach(d => { byBloodType[d.bloodType] = (byBloodType[d.bloodType]||0)+1; });
  res.json({
    total: donors.length,
    available: donors.filter(d => d.isAvailable).length,
    byBloodType: Object.entries(byBloodType).map(([_id, count]) => ({ _id, count }))
  });
});

app.get('/api/donors/nearby', authMiddleware, (req, res) => {
  const { bloodType, lat, lng, radius } = req.query;
  let list = users.filter(u => u.role === 'donor' && u.isAvailable);
  if (bloodType && bloodType !== 'All') list = list.filter(d => d.bloodType === bloodType);
  if (lat && lng && radius) {
    list = list.filter(d => {
      const dLat = d.location?.coordinates[1] || 0;
      const dLng = d.location?.coordinates[0] || 0;
      return getDistance(lat, lng, dLat, dLng) <= radius;
    });
  }
  res.json(list.map(u => safeUser(u, req.user)));
});

app.patch('/api/donors/:id/availability', authMiddleware, (req, res) => {
  const user = users.find(u => u._id === req.params.id);
  if (!user) return res.status(404).json({ message: 'Not found' });
  user.isAvailable = req.body.isAvailable;
  saveData();
  res.json(safeUser(user, req.user));
});

app.post('/api/donors/:id/donate', authMiddleware, (req, res) => {
  const user = users.find(u => u._id === req.params.id);
  if (!user) return res.status(404).json({ message: 'Not found' });
  user.lastDonationDate = new Date();
  user.totalDonations = (user.totalDonations||0) + 1;
  user.tokens = (user.tokens||0) + 10;
  user.isAvailable = false;
  const tk = { _id: newId(), tokenId: `BT-${Date.now()}-${Math.random().toString(36).substr(2,5).toUpperCase()}`, donor: { _id:user._id, name:user.name, bloodType:user.bloodType }, hospital: req.body.hospital||'Unknown', bloodType: user.bloodType, units: req.body.units||1, isValid:true, donationDate: new Date(), createdAt: new Date() };
  bloodTokens.push(tk);
  saveData();
  res.json({ user: safeUser(user, req.user), token: tk });
});

// ─────────────────────────────────────────
//  BLOOD REQUEST ROUTES
// ─────────────────────────────────────────
app.get('/api/requests', (req, res) => {
  const { status, bloodType } = req.query;
  let list = [...bloodRequests];
  if (status) list = list.filter(r => r.status === status);
  if (bloodType) list = list.filter(r => r.bloodType === bloodType);
  res.json(list.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

app.get('/api/requests/stats', (req, res) => {
  const total = bloodRequests.length;
  const pending = bloodRequests.filter(r => r.status==='pending').length;
  const fulfilled = bloodRequests.filter(r => r.status==='fulfilled').length;
  const byBloodType = {};
  bloodRequests.forEach(r => { byBloodType[r.bloodType] = (byBloodType[r.bloodType]||0)+1; });
  res.json({ total, pending, fulfilled, byBloodType: Object.entries(byBloodType).map(([_id,count])=>({_id,count})) });
});

app.post('/api/requests', (req, res) => {
  const { lat, lng, radius, ...rest } = req.body;
  const r = { _id: newId(), ...rest, lat, lng, radius, status:'pending', matchedDonors:[], respondedDonors:[], createdAt: new Date() };
  let matchedDonors = users.filter(u => u.role==='donor' && u.isAvailable && u.bloodType===r.bloodType);
  if (lat && lng && radius) {
    matchedDonors = matchedDonors.filter(d => {
      const dLat = d.location?.coordinates[1] || 0;
      const dLng = d.location?.coordinates[0] || 0;
      return getDistance(lat, lng, dLat, dLng) <= radius;
    });
  }
  r.matchedDonors = matchedDonors.map(d => d._id);
  bloodRequests.unshift(r);

  matchedDonors.forEach(donor => {
    const sid = userSockets[donor._id];
    if (sid) {
      io.to(sid).emit('notification_alert', {
        title: '🚨 MATCHED DONOR ALERT',
        message: `Urgent! ${r.units} unit(s) of ${r.bloodType} blood needed at ${r.hospital}. You are within our ${radius}km radius!`
      });
    }
  });

  io.emit('new_request', { request: r, matchedCount: matchedDonors.length });
  saveData();
  res.status(201).json({ request: r, matchedDonors });
});

app.patch('/api/requests/:id', (req, res) => {
  const idx = bloodRequests.findIndex(r => r._id === req.params.id);
  if (idx < 0) return res.status(404).json({ message: 'Not found' });
  bloodRequests[idx] = { ...bloodRequests[idx], ...req.body };
  saveData();
  res.json(bloodRequests[idx]);
});

// ─────────────────────────────────────────
//  INVENTORY ROUTES
// ─────────────────────────────────────────
app.get('/api/inventory', (req, res) => res.json(inventory));

app.post('/api/inventory/update', (req, res) => {
  const { hospital, bloodType, units } = req.body;
  const idx = inventory.findIndex(i => i.hospital===hospital && i.bloodType===bloodType);
  if (idx >= 0) { inventory[idx].units = units; inventory[idx].lastUpdated = new Date(); }
  else inventory.push({ _id: newId(), hospital, bloodType, units, minThreshold:5, lastUpdated:new Date() });
  io.emit('inventory_update', inventory[idx>=0?idx:inventory.length-1]);
  saveData();
  res.json(inventory[idx>=0?idx:inventory.length-1]);
});

app.get('/api/inventory/alerts', (req, res) => {
  res.json(inventory.filter(i => i.units <= i.minThreshold));
});

app.get('/api/inventory/summary', (req, res) => {
  const summary = {};
  inventory.forEach(i => {
    if (!summary[i.bloodType]) summary[i.bloodType] = { _id: i.bloodType, totalUnits:0, hospitals:[] };
    summary[i.bloodType].totalUnits += i.units;
    summary[i.bloodType].hospitals.push(i.hospital);
  });
  res.json(Object.values(summary).sort((a,b)=>a._id.localeCompare(b._id)));
});

// ─────────────────────────────────────────
//  BROADCAST ROUTES
// ─────────────────────────────────────────
app.get('/api/broadcast', (req, res) => res.json(broadcasts));

app.post('/api/broadcast/send', authMiddleware, (req, res) => {
  // RBAC: Only admins (or hospitals if permitted)
  if (req.user.role !== 'admin' && req.user.role !== 'hospital') {
      return res.status(403).json({ message: 'Unauthorized to send global alerts' });
  }

  const { bloodType, lat, lng, radius } = req.body;
  let targetDonors = users.filter(u => u.role==='donor' && u.isAvailable);
  if (bloodType && bloodType !== 'All') targetDonors = targetDonors.filter(d => d.bloodType === bloodType);
  
  if (lat && lng && radius) {
    targetDonors = targetDonors.filter(d => {
      const dLat = d.location?.coordinates[1] || 0;
      const dLng = d.location?.coordinates[0] || 0;
      return getDistance(lat, lng, dLat, dLng) <= radius;
    });
  }

  const b = { _id: newId(), ...req.body, targetDonors: targetDonors.map(d=>d._id), status:'sent', createdAt: new Date() };
  broadcasts.unshift(b);
  io.emit('emergency_broadcast', { broadcast: b, donorCount: targetDonors.length, timestamp: new Date() });
  saveData();
  res.json({ broadcast: b, donorCount: targetDonors.length, message: `Broadcast sent to ${targetDonors.length} donors` });
});

// ─────────────────────────────────────────
//  TOKEN ROUTES
// ─────────────────────────────────────────
app.get('/api/tokens', (req, res) => res.json(bloodTokens));

app.get('/api/tokens/donor/:id', (req, res) => {
  res.json(bloodTokens.filter(t => t.donor?._id === req.params.id));
});

app.get('/api/tokens/verify/:tokenId', (req, res) => {
  const token = bloodTokens.find(t => t.tokenId === req.params.tokenId);
  if (!token) return res.status(404).json({ message: 'Token not found' });
  res.json({ valid: token.isValid, token });
});

// ─────────────────────────────────────────
//  SOCKET.IO
// ─────────────────────────────────────────
const userSockets = {};

io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);
  socket.on('register_user', (userId) => {
    userSockets[userId] = socket.id;
  });
  socket.on('disconnect', () => {
    console.log('🔌 Disconnected:', socket.id);
    for (const [userId, sid] of Object.entries(userSockets)) {
      if (sid === socket.id) delete userSockets[userId];
    }
  });
});

// ─────────────────────────────────────────
//  START
// ─────────────────────────────────────────
const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!loadData()) {
    await seedData();
    saveData();
  }
  
  server.listen(PORT, () => {
    console.log(`🚀 BloodBridge Server running on port ${PORT}`);
    console.log('✅ Data persistence enabled via data.json');
    console.log('👤 Admin: admin@blooddonor.com / admin123');
    console.log('👤 Donor: donor1@example.com  / donor123');
  });
}

startServer();
