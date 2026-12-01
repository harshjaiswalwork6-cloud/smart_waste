const path = require('path');
module.paths.push(path.resolve(__dirname, '../backend/node_modules'));
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const User = require('../backend/models/User');
const ScrapCategory = require('../backend/models/ScrapCategory');
const Wallet = require('../backend/models/Wallet');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/smartwaste';

const categories = [
  {
    name: 'Plastic Waste',
    description: 'Recyclable plastic materials including PET bottles, HDPE containers, PVC pipes, and other plastic items.',
    pricePerKg: 8,
    unit: 'kg',
    acceptedMaterials: ['PET bottles', 'HDPE containers', 'PVC pipes', 'Polypropylene', 'Plastic bags', 'Foam packaging'],
    conditionRequirements: 'Must be clean and dry. Remove caps and labels if possible. No contaminated or food-soiled plastic.',
    isActive: true,
  },
  {
    name: 'Paper/Newspaper',
    description: 'Old newspapers, magazines, books, office paper, and other paper-based materials ready for recycling.',
    pricePerKg: 12,
    unit: 'kg',
    acceptedMaterials: ['Newspapers', 'Magazines', 'Books', 'Office paper', 'Notebooks', 'Junk mail'],
    conditionRequirements: 'Must be dry. Remove plastic covers, staples, and binder clips when possible. No wet or heavily soiled paper.',
    isActive: true,
  },
  {
    name: 'Cardboard',
    description: 'Corrugated cardboard boxes, cartons, and paperboard packaging materials.',
    pricePerKg: 6,
    unit: 'kg',
    acceptedMaterials: ['Corrugated boxes', 'Shipping cartons', 'Cereal boxes', 'Paperboard', 'Cardboard tubes'],
    conditionRequirements: 'Must be flattened and dry. Remove tape and staples. No wax-coated cardboard.',
    isActive: true,
  },
  {
    name: 'Iron & Steel',
    description: 'Ferrous metal scrap including steel beams, iron pipes, tin cans, and other iron-based materials.',
    pricePerKg: 28,
    unit: 'kg',
    acceptedMaterials: ['Steel beams', 'Iron pipes', 'Tin cans', 'Steel furniture', 'Car parts', 'Metal railings'],
    conditionRequirements: 'Remove non-metal attachments (rubber, plastic) if possible. Surface rust is acceptable. No radioactive or hazardous materials.',
    isActive: true,
  },
  {
    name: 'Aluminium',
    description: 'Aluminium cans, foil, window frames, utensils, and other aluminium scrap materials.',
    pricePerKg: 85,
    unit: 'kg',
    acceptedMaterials: ['Aluminium cans', 'Foil', 'Window frames', 'Utensils', 'Aluminium wires', 'Bike frames'],
    conditionRequirements: 'Must be free of iron or steel contamination. Clean and dry preferred. Aluminium cans should be crushed for efficiency.',
    isActive: true,
  },
  {
    name: 'Copper',
    description: 'Copper wire, pipes, fittings, and other copper materials — one of the most valuable recyclable metals.',
    pricePerKg: 450,
    unit: 'kg',
    acceptedMaterials: ['Copper wire', 'Copper pipes', 'Electrical cables', 'Copper fittings', 'Heat exchangers', 'Plumbing fittings'],
    conditionRequirements: 'Remove insulation from wires for best rates. Separate from other metals. No copper-plated or copper-alloy materials at copper rate.',
    isActive: true,
  },
  {
    name: 'Brass',
    description: 'Brass fittings, valves, taps, keys, and other brass alloy components.',
    pricePerKg: 280,
    unit: 'kg',
    acceptedMaterials: ['Brass taps', 'Brass valves', 'Door handles', 'Locks and keys', 'Plumbing fittings', 'Musical instrument parts'],
    conditionRequirements: 'Must be identified correctly as brass (yellow metal). Remove attached iron or steel parts. Light surface tarnish is acceptable.',
    isActive: true,
  },
  {
    name: 'Glass Bottles',
    description: 'Glass bottles, jars, and containers for recycling. Excludes broken glass, mirrors, and windows.',
    pricePerKg: 2,
    unit: 'kg',
    acceptedMaterials: ['Glass bottles', 'Glass jars', 'Glass containers', 'Wine bottles', 'Beer bottles', 'Medicine bottles'],
    conditionRequirements: 'Must be empty and rinsed. Remove caps and lids. No broken glass, mirrors, light bulbs, or ceramic materials.',
    isActive: true,
  },
  {
    name: 'E-Waste',
    description: 'Electronic waste including old phones, laptops, computers, TVs, and other electronic devices.',
    pricePerKg: 60,
    unit: 'kg',
    acceptedMaterials: ['Mobile phones', 'Laptops', 'Desktops', 'Televisions', 'Printers', 'Circuit boards', 'Keyboards', 'Monitors'],
    conditionRequirements: 'Remove personal data before disposal. All types accepted regardless of condition. Batteries should be removed if possible (handled separately).',
    isActive: true,
  },
  {
    name: 'Other',
    description: 'Miscellaneous recyclable materials not covered by specific categories.',
    pricePerKg: 5,
    unit: 'kg',
    acceptedMaterials: ['Mixed metals', 'Rubber', 'Textile/fabric', 'Wood', 'Mixed recyclables'],
    conditionRequirements: 'Must be recyclable and non-hazardous. Contact us to verify specific items.',
    isActive: true,
  },
];

const seedData = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected');

    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      ScrapCategory.deleteMany({}),
      Wallet.deleteMany({}),
    ]);
    console.log('✅ Existing data cleared');

    // Create users
    console.log('👤 Creating users...');
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@smartwaste.com',
      password: 'Admin@123',
      role: 'admin',
      phone: '9000000001',
      isActive: true,
    });

    const agent = await User.create({
      name: 'Agent User',
      email: 'agent@smartwaste.com',
      password: 'Agent@123',
      role: 'agent',
      phone: '9000000002',
      isActive: true,
    });

    const customer = await User.create({
      name: 'Sample Customer',
      email: 'customer@smartwaste.com',
      password: 'Customer@123',
      role: 'customer',
      phone: '9000000003',
      addresses: [
        {
          label: 'Home',
          street: '123 Green Street',
          city: 'Bangalore',
          state: 'Karnataka',
          pincode: '560001',
          isDefault: true,
        },
      ],
      isActive: true,
    });

    console.log('✅ Users created: admin, agent, customer');

    // Create wallets for all users
    console.log('💰 Creating wallets...');
    await Promise.all([
      Wallet.create({ user: admin._id, balance: 0 }),
      Wallet.create({ user: agent._id, balance: 0 }),
      Wallet.create({ user: customer._id, balance: 0 }),
    ]);
    console.log('✅ Wallets created');

    // Create scrap categories
    console.log('📦 Creating scrap categories...');
    const createdCategories = await ScrapCategory.insertMany(categories);
    console.log(`✅ ${createdCategories.length} scrap categories created`);

    console.log('\n✅ Seed complete');
    console.log('\n📋 Test Credentials:');
    console.log('  Admin   → admin@smartwaste.com    / Admin@123');
    console.log('  Agent   → agent@smartwaste.com    / Agent@123');
    console.log('  Customer → customer@smartwaste.com / Customer@123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seedData();
