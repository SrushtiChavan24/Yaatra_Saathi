const { generatePrice, generateDuration, generateTimes } = require('../utils/priceGenerator');

// Airlines for flights
const AIRLINES = ['IndiGo', 'Air India', 'SpiceJet', 'Vistara', 'GoAir', 'AirAsia'];
const FLIGHT_NUMBERS = ['6E', 'AI', 'SG', 'UK', 'G8', 'I5'];

// Train operators
const TRAIN_NAMES = [
  'Rajdhani Express',
  'Shatabdi Express',
  'Duronto Express',
  'Garib Rath Express',
  'Tejas Express',
  'Gatimaan Express'
];

// Bus operators
const BUS_OPERATORS = [
  'Volvo Multi-Axle',
  'Mercedes Benz',
  'Scania',
  'Tata Marcopolo',
  'Ashok Leyland',
  'Mahindra'
];

/**
 * Search Flights
 */
const searchFlights = async (req, res) => {
  try {
    const { from, to, departure, return: returnDate, passengers = 1 } = req.body;

    if (!from || !to || !departure) {
      return res.status(400).json({
        success: false,
        message: 'From, To, and Departure date are required'
      });
    }

    // Generate 3-4 flight results
    const results = [];
    const numResults = 4;

    for (let i = 0; i < numResults; i++) {
      const airline = AIRLINES[i % AIRLINES.length];
      const flightPrefix = FLIGHT_NUMBERS[i % FLIGHT_NUMBERS.length];
      const flightNumber = `${flightPrefix}${1000 + i}${Math.floor(Math.random() * 10)}`;
      
      const duration = generateDuration(from, to, 'flight', i);
      const times = generateTimes(departure, duration, i);
      const price = generatePrice(from, to, departure, 'flight', i);

      results.push({
        id: `flight-${i}-${Date.now()}`,
        airline,
        flightNumber,
        from: from.trim(),
        to: to.trim(),
        departureTime: times.departureTime,
        arrivalTime: times.arrivalTime,
        departure: times.departure,
        arrival: times.arrival,
        duration,
        price: Math.round(price * passengers),
        pricePerPerson: price,
        passengers,
        stops: i === 0 ? 0 : (i === 1 ? 1 : 2), // First is direct, others have stops
        class: i < 2 ? 'Economy' : 'Business',
        available: true,
        seatsAvailable: 20 + (i * 5)
      });

      // Add return flight if return date provided
      if (returnDate && i < 2) {
        const returnDuration = generateDuration(to, from, 'flight', i + 10);
        const returnTimes = generateTimes(returnDate, returnDuration, i + 10);
        const returnPrice = generatePrice(to, from, returnDate, 'flight', i + 10);
        
        results.push({
          id: `flight-return-${i}-${Date.now()}`,
          airline,
          flightNumber: `${flightPrefix}${2000 + i}${Math.floor(Math.random() * 10)}`,
          from: to.trim(),
          to: from.trim(),
          departureTime: returnTimes.departureTime,
          arrivalTime: returnTimes.arrivalTime,
          departure: returnTimes.departure,
          arrival: returnTimes.arrival,
          duration: returnDuration,
          price: Math.round(returnPrice * passengers),
          pricePerPerson: returnPrice,
          passengers,
          stops: i === 0 ? 0 : 1,
          class: i < 2 ? 'Economy' : 'Business',
          available: true,
          seatsAvailable: 20 + (i * 5),
          isReturn: true
        });
      }
    }

    res.json({
      success: true,
      results,
      count: results.length
    });
  } catch (error) {
    console.error('Flight search error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching flights',
      error: error.message
    });
  }
};

/**
 * Search Trains
 */
const searchTrains = async (req, res) => {
  try {
    const { from, to, departure, passengers = 1 } = req.body;

    if (!from || !to || !departure) {
      return res.status(400).json({
        success: false,
        message: 'From, To, and Departure date are required'
      });
    }

    const results = [];
    const numResults = 4;

    for (let i = 0; i < numResults; i++) {
      const trainName = TRAIN_NAMES[i % TRAIN_NAMES.length];
      const trainNumber = `${Math.floor(Math.random() * 9) + 1}${String(10000 + i).padStart(4, '0')}`;
      
      const duration = generateDuration(from, to, 'train', i);
      const times = generateTimes(departure, duration, i);
      const basePrice = generatePrice(from, to, departure, 'train', i);
      
      // Different classes have different prices
      const classes = ['AC 1 Tier', 'AC 2 Tier', 'AC 3 Tier', 'Sleeper'];
      const classMultipliers = [3, 2, 1.5, 1];
      const selectedClass = classes[i % classes.length];
      const price = Math.round(basePrice * classMultipliers[i % classMultipliers.length]);

      results.push({
        id: `train-${i}-${Date.now()}`,
        trainName,
        trainNumber,
        from: from.trim(),
        to: to.trim(),
        departureTime: times.departureTime,
        arrivalTime: times.arrivalTime,
        departure: times.departure,
        arrival: times.arrival,
        duration,
        price: Math.round(price * passengers),
        pricePerPerson: price,
        passengers,
        class: selectedClass,
        available: true,
        seatsAvailable: 30 + (i * 10)
      });
    }

    res.json({
      success: true,
      results,
      count: results.length
    });
  } catch (error) {
    console.error('Train search error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching trains',
      error: error.message
    });
  }
};

/**
 * Search Buses
 */
const searchBuses = async (req, res) => {
  try {
    const { from, to, departure, passengers = 1 } = req.body;

    if (!from || !to || !departure) {
      return res.status(400).json({
        success: false,
        message: 'From, To, and Departure date are required'
      });
    }

    const results = [];
    const numResults = 4;

    for (let i = 0; i < numResults; i++) {
      const operator = BUS_OPERATORS[i % BUS_OPERATORS.length];
      
      const duration = generateDuration(from, to, 'bus', i);
      const times = generateTimes(departure, duration, i);
      const basePrice = generatePrice(from, to, departure, 'bus', i);
      
      // Different bus types have different prices
      const busTypes = ['AC Sleeper', 'AC Semi-Sleeper', 'AC Seater', 'Non-AC Sleeper'];
      const typeMultipliers = [1.5, 1.2, 1, 0.8];
      const selectedType = busTypes[i % busTypes.length];
      const price = Math.round(basePrice * typeMultipliers[i % typeMultipliers.length]);

      results.push({
        id: `bus-${i}-${Date.now()}`,
        operator,
        from: from.trim(),
        to: to.trim(),
        departureTime: times.departureTime,
        arrivalTime: times.arrivalTime,
        departure: times.departure,
        arrival: times.arrival,
        duration,
        price: Math.round(price * passengers),
        pricePerPerson: price,
        passengers,
        type: selectedType,
        available: true,
        seatsAvailable: 25 + (i * 5)
      });
    }

    res.json({
      success: true,
      results,
      count: results.length
    });
  } catch (error) {
    console.error('Bus search error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching buses',
      error: error.message
    });
  }
};

module.exports = {
  searchFlights,
  searchTrains,
  searchBuses
};

