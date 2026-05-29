const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();

const seedAdmin = async () => {
  await connectDB();
  const existing = await User.findOne({ role: 'admin' });
  if (existing) {
    console.log('Admin user already exists:', existing.email);
    process.exit(0);
  }

  const admin = await User.create({
    name: 'NearbyBites Admin',
    email: 'admin@nearbybites.com',
    password: 'Admin@1234',
    role: 'admin',
    approved: true,
    active: true,
  });
  console.log('Created admin user:', admin.email);
  process.exit(0);
};

seedAdmin().catch((error) => {
  console.error(error);
  process.exit(1);
});
