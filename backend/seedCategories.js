
const mongoose = require('mongoose');
require('dotenv').config();

const ScrapCategory = require('./models/ScrapCategory');

const categories = [
  { name: 'Plastic Waste', pricePerKg: 8 },
  { name: 'Paper/Newspaper', pricePerKg: 12 },
  { name: 'Cardboard', pricePerKg: 6 },
  { name: 'Iron & Steel', pricePerKg: 28 },
  { name: 'Aluminium', pricePerKg: 85 },
  { name: 'Copper', pricePerKg: 450 },
  { name: 'Brass', pricePerKg: 280 },
  { name: 'Glass Bottles', pricePerKg: 2 },
  { name: 'E-Waste', pricePerKg: 60 },
  { name: 'Stainless Steel', pricePerKg: 35 },
  { name: 'Tin Cans', pricePerKg: 10 },
  { name: 'Old Clothes & Textiles', pricePerKg: 5 },
  { name: 'Rubber & Tyres', pricePerKg: 8 },
  { name: 'Wood Scrap', pricePerKg: 4 },
  { name: 'Used Books', pricePerKg: 10 },
  { name: 'Other', pricePerKg: 5 }
];

async function seedCategories() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    for (const category of categories) {
      await ScrapCategory.updateOne(
        { name: category.name },
        {
          $set: {
            pricePerKg: category.pricePerKg,
            isActive: true
          }
        },
        { upsert: true }
      );
    }

    console.log('10 scrap categories added successfully!');
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
}

seedCategories();
