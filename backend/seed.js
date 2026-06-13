/**
 * Database Seeding Script
 * 
 * This script populates MongoDB with initial data from JSON files
 * Run with: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Import models
const Flight = require('./models/Flight');
const Hotel = require('./models/Hotel');
const Train = require('./models/Train');
const Bus = require('./models/Bus');
const Destination = require('./models/Destination');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/yaatra_saathi', {
      serverSelectionTimeoutMS: 5000
    });
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Load JSON data
const loadJSONData = (filename) => {
  const filePath = path.join(__dirname, 'data', filename);
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  }
  console.warn(`⚠️  File not found: ${filename}`);
  return [];
};

// Seed functions
const seedFlights = async () => {
  try {
    const flights = loadJSONData('flights.json');
    if (flights.length === 0) return;

    // Clear existing flights
    await Flight.deleteMany({});
    
    // Insert flights
    const flightDocs = flights.map(flight => ({
      airline: flight.airline,
      flightNumber: flight.flightNumber,
      from: flight.from,
      to: flight.to,
      departureTime: flight.departureTime,
      arrivalTime: flight.arrivalTime,
      duration: flight.duration,
      price: flight.price,
      stops: flight.stops || 0,
      aircraft: flight.aircraft,
      class: flight.class || 'Economy',
      available: flight.available !== false
    }));

    await Flight.insertMany(flightDocs);
    console.log(`✅ Seeded ${flightDocs.length} flights`);
  } catch (error) {
    console.error('❌ Error seeding flights:', error.message);
  }
};

const seedHotels = async () => {
  try {
    const hotels = loadJSONData('hotels.json');
    if (hotels.length === 0) return;

    await Hotel.deleteMany({});
    
    const hotelDocs = hotels.map(hotel => ({
      name: hotel.name,
      location: hotel.location,
      city: hotel.city,
      price: hotel.price,
      rating: hotel.rating || 4.0,
      amenities: hotel.amenities || [],
      available: hotel.available !== false,
      rooms: hotel.rooms || 50,
      roomsAvailable: hotel.rooms || 50
    }));

    await Hotel.insertMany(hotelDocs);
    console.log(`✅ Seeded ${hotelDocs.length} hotels`);
  } catch (error) {
    console.error('❌ Error seeding hotels:', error.message);
  }
};

const seedTrains = async () => {
  try {
    const trains = loadJSONData('trains.json');
    if (trains.length === 0) return;

    await Train.deleteMany({});
    
    const trainDocs = trains.map(train => ({
      trainName: train.trainName,
      trainNumber: train.trainNumber,
      from: train.from,
      to: train.to,
      departureTime: train.departureTime,
      arrivalTime: train.arrivalTime,
      duration: train.duration,
      price: train.price,
      class: train.class || 'AC 3 Tier',
      available: train.available !== false,
      seatsAvailable: 50
    }));

    await Train.insertMany(trainDocs);
    console.log(`✅ Seeded ${trainDocs.length} trains`);
  } catch (error) {
    console.error('❌ Error seeding trains:', error.message);
  }
};

const seedBuses = async () => {
  try {
    const buses = loadJSONData('buses.json');
    if (buses.length === 0) return;

    await Bus.deleteMany({});
    
    const busDocs = buses.map(bus => ({
      operator: bus.operator,
      from: bus.from,
      to: bus.to,
      departureTime: bus.departureTime,
      arrivalTime: bus.arrivalTime,
      duration: bus.duration,
      price: bus.price,
      type: bus.type || 'AC Sleeper',
      available: bus.available !== false,
      seatsAvailable: 40
    }));

    await Bus.insertMany(busDocs);
    console.log(`✅ Seeded ${busDocs.length} buses`);
  } catch (error) {
    console.error('❌ Error seeding buses:', error.message);
  }
};

const seedDestinations = async () => {
  try {
    const destinations = loadJSONData('destinations.json');
    if (destinations.length === 0) return;

    await Destination.deleteMany({});
    
    const destinationDocs = destinations.map(dest => ({
      name: dest.name,
      location: dest.location,
      duration: dest.duration,
      price: dest.price,
      includes: dest.includes || [],
      description: dest.description || '',
      available: dest.available !== false,
      rating: dest.rating || 4.0
    }));

    await Destination.insertMany(destinationDocs);
    console.log(`✅ Seeded ${destinationDocs.length} destinations`);
  } catch (error) {
    console.error('❌ Error seeding destinations:', error.message);
  }
};

// Main seed function
const seed = async () => {
  try {
    await connectDB();
    
    console.log('🌱 Starting database seeding...\n');
    
    await seedFlights();
    await seedHotels();
    await seedTrains();
    await seedBuses();
    await seedDestinations();
    
    console.log('\n✅ Database seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

// Run seed if called directly
if (require.main === module) {
  seed();
}

module.exports = { seed };
