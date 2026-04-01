const User = require('../models/User');

async function sendDonationReminders() {
  // Find donors whose last donation was 90+ days ago and are still marked unavailable
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const donors = await User.find({
    role: 'donor',
    isAvailable: false,
    lastDonationDate: { $lte: ninetyDaysAgo }
  });

  for (const donor of donors) {
    // Mark as available again
    donor.isAvailable = true;
    await donor.save();
    console.log(`Reminder: ${donor.name} (${donor.email}) is now eligible to donate again.`);
    // In production: send actual SMS/email here
  }

  return donors.length;
}

module.exports = { sendDonationReminders };
