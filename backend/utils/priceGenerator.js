/**
 * Deterministic Price Generator
 * Generates consistent prices based on route, date, and type
 */

/**
 * Generate a deterministic price based on route and date
 * @param {string} from - Origin city
 * @param {string} to - Destination city
 * @param {string} date - Departure date (YYYY-MM-DD)
 * @param {string} type - 'flight', 'train', or 'bus'
 * @param {number} index - Index of result (0-3) for variation
 * @returns {number} Price in INR
 */
function generatePrice(from, to, date, type, index = 0) {
  // Normalize city names for consistent hashing
  const fromNorm = (from || '').toLowerCase().trim();
  const toNorm = (to || '').toLowerCase().trim();
  
  // Base price multipliers by type
  const baseMultipliers = {
    flight: 5000,
    train: 800,
    bus: 500
  };
  
  // Create a deterministic seed from route
  let seed = 0;
  for (let i = 0; i < fromNorm.length; i++) {
    seed += fromNorm.charCodeAt(i) * (i + 1);
  }
  for (let i = 0; i < toNorm.length; i++) {
    seed += toNorm.charCodeAt(i) * (i + 1) * 2;
  }
  
  // Add date factor (day of year)
  if (date) {
    const dateObj = new Date(date);
    const dayOfYear = Math.floor((dateObj - new Date(dateObj.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
    seed += dayOfYear * 100;
  }
  
  // Add type factor
  const typeFactor = baseMultipliers[type] || 1000;
  seed += typeFactor;
  
  // Generate price with variation based on index
  const basePrice = typeFactor + (seed % (typeFactor * 2));
  const variation = (index % 4) * (typeFactor * 0.15); // 0%, 15%, 30%, 45% variation
  
  // Round to nearest 50
  const price = Math.round((basePrice + variation) / 50) * 50;
  
  // Ensure minimum prices
  const minPrices = {
    flight: 2000,
    train: 300,
    bus: 200
  };
  
  return Math.max(price, minPrices[type] || 500);
}

/**
 * Generate duration based on route and type
 */
function generateDuration(from, to, type, index = 0) {
  const fromNorm = (from || '').toLowerCase().trim();
  const toNorm = (to || '').toLowerCase().trim();
  
  let seed = 0;
  for (let i = 0; i < fromNorm.length; i++) {
    seed += fromNorm.charCodeAt(i);
  }
  for (let i = 0; i < toNorm.length; i++) {
    seed += toNorm.charCodeAt(i);
  }
  
  const baseDurations = {
    flight: { min: 1, max: 3 }, // hours
    train: { min: 4, max: 24 }, // hours
    bus: { min: 3, max: 12 } // hours
  };
  
  const durationRange = baseDurations[type] || { min: 2, max: 6 };
  const hours = durationRange.min + (seed % (durationRange.max - durationRange.min + 1)) + (index % 2);
  
  if (type === 'flight') {
    return `${hours}h ${(index * 15) % 60}m`;
  } else {
    return `${hours}h ${(index * 10) % 60}m`;
  }
}

/**
 * Generate departure/arrival times
 */
function generateTimes(date, duration, index = 0) {
  if (!date) {
    const now = new Date();
    date = now.toISOString().split('T')[0];
  }
  
  // Parse duration to hours
  const hoursMatch = duration.match(/(\d+)h/);
  const hours = hoursMatch ? parseInt(hoursMatch[1]) : 2;
  const minutesMatch = duration.match(/(\d+)m/);
  const minutes = minutesMatch ? parseInt(minutesMatch[1]) : 0;
  
  // Generate departure time (morning: 6-12, afternoon: 12-18, evening: 18-24, night: 0-6)
  const departureHour = 6 + (index % 4) * 4 + (index % 2) * 2; // 6, 10, 14, 18, etc.
  const departureMinute = (index * 15) % 60;
  
  const departure = new Date(`${date}T${String(departureHour).padStart(2, '0')}:${String(departureMinute).padStart(2, '0')}:00`);
  
  // Calculate arrival
  const arrival = new Date(departure);
  arrival.setHours(arrival.getHours() + hours);
  arrival.setMinutes(arrival.getMinutes() + minutes);
  
  return {
    departure: departure.toISOString(),
    arrival: arrival.toISOString(),
    departureTime: `${String(departureHour).padStart(2, '0')}:${String(departureMinute).padStart(2, '0')}`,
    arrivalTime: `${String(arrival.getHours()).padStart(2, '0')}:${String(arrival.getMinutes()).padStart(2, '0')}`
  };
}

module.exports = {
  generatePrice,
  generateDuration,
  generateTimes
};

