const User = require('../models/User');
const Inventory = require('../models/Inventory');
const BloodRequest = require('../models/BloodRequest');
const BloodToken = require('../models/BloodToken');
const Broadcast = require('../models/Broadcast');

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const hospitals = ['City General Hospital', 'Apollo Medical Center', 'Metro Blood Bank', 'Sunrise Hospital', 'National Health Institute'];

// Indian cities with coordinates [lng, lat]
const cityCoords = {
  'Mumbai': [72.8777, 19.0760],
  'Delhi': [77.1025, 28.7041],
  'Bangalore': [77.5946, 12.9716],
  'Chennai': [80.2707, 13.0827],
  'Hyderabad': [78.4867, 17.3850],
  'Kolkata': [88.3639, 22.5726],
  'Pune': [73.8567, 18.5204],
  'Ahmedabad': [72.5714, 23.0225],
};

const cities = Object.keys(cityCoords);

module.exports = async function seeder() {
  try {
    const existingUsers = await User.countDocuments();
    if (existingUsers > 2) return; // Already seeded

    console.log('🌱 Seeding demo data...');

    // Create admin
    const admin = new User({
      name: 'Admin User',
      email: 'admin@blooddonor.com',
      password: 'admin123',
      role: 'admin',
      bloodType: 'O+',
      phone: '+919000000000',
      address: 'Mumbai, Maharashtra',
      location: { type: 'Point', coordinates: cityCoords['Mumbai'] },
      isAvailable: false
    });
    await admin.save();

    // Create demo donors
    const names = ['Arjun Sharma', 'Priya Patel', 'Rahul Singh', 'Anjali Mehta', 'Vikram Rao',
      'Sonia Gupta', 'Deepak Kumar', 'Kavita Joshi', 'Arun Nair', 'Meera Pillai',
      'Suresh Verma', 'Lakshmi Iyengar', 'Rohan Khanna', 'Pooja Reddy', 'Nitin Desai'];

    for (let i = 0; i < names.length; i++) {
      const city = cities[i % cities.length];
      const [lng, lat] = cityCoords[city];
      const lastDonation = i % 3 === 0 ? new Date(Date.now() - 45 * 24 * 60 * 60 * 1000) : null;
      const donor = new User({
        name: names[i],
        email: `donor${i + 1}@example.com`,
        password: 'donor123',
        role: 'donor',
        bloodType: bloodTypes[i % bloodTypes.length],
        phone: `+9190${String(10000000 + i).slice(1)}`,
        address: `${city}, India`,
        location: {
          type: 'Point',
          coordinates: [lng + (Math.random() - 0.5) * 0.1, lat + (Math.random() - 0.5) * 0.1]
        },
        isAvailable: i % 4 !== 0,
        lastDonationDate: lastDonation,
        totalDonations: Math.floor(Math.random() * 10),
        tokens: Math.floor(Math.random() * 100)
      });
      await donor.save();
    }

    // Seed inventory
    for (const hospital of hospitals) {
      for (const bt of bloodTypes) {
        const inv = new Inventory({
          hospital,
          bloodType: bt,
          units: Math.floor(Math.random() * 30),
          minThreshold: 5
        });
        await inv.save();
      }
    }

    // Seed blood requests
    const requestData = [
      { hospital: 'City General Hospital', patientName: 'Raj Kumar', bloodType: 'O-', units: 3, urgency: 'critical', address: 'Mumbai', contactPhone: '+919876543210' },
      { hospital: 'Apollo Medical Center', patientName: 'Sunita Devi', bloodType: 'A+', units: 2, urgency: 'high', address: 'Delhi', contactPhone: '+919876543211' },
      { hospital: 'Metro Blood Bank', patientName: 'Ravi Shah', bloodType: 'B+', units: 4, urgency: 'medium', address: 'Bangalore', contactPhone: '+919876543212' },
      { hospital: 'Sunrise Hospital', patientName: 'Meena Iyer', bloodType: 'AB+', units: 1, urgency: 'low', address: 'Chennai', contactPhone: '+919876543213' },
    ];

    for (const r of requestData) {
      const req = new BloodRequest({ ...r, status: 'pending' });
      await req.save();
    }

    // Seed some blood tokens
    const donors = await User.find({ role: 'donor' }).limit(5);
    for (const donor of donors) {
      const bt = new BloodToken({
        donor: donor._id,
        hospital: hospitals[0],
        bloodType: donor.bloodType,
        units: 1,
        verifiedBy: 'City General Hospital',
      });
      await bt.save();
    }

    // Seed a broadcast
    const broadcastSample = new Broadcast({
      title: '🚨 URGENT: O- Blood Needed',
      message: 'Patient at City General Hospital requires O- blood urgently. Please respond if available.',
      bloodType: 'O-',
      urgency: 'critical',
      hospital: 'City General Hospital',
      status: 'sent',
      channel: 'all'
    });
    await broadcastSample.save();

    console.log('✅ Demo data seeded successfully');
  } catch (err) {
    console.log('Seeder error:', err.message);
  }
};
