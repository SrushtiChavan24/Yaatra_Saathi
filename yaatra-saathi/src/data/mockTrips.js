// Mock data for trips (bot-planned, confirmed, history)
// localStorage keys: 'ys_bot_planned_trips', 'ys_confirmed_trips', 'ys_trip_history'

export const mockBotPlannedTrips = [
  {
    id: 'bot_001',
    title: 'Goa Beach Getaway',
    destination: 'Goa',
    dates: '2025-03-15 to 2025-03-18',
    budget: 15000,
    duration: 4,
    generatedAt: '2025-02-20',
    itinerary: 'Day 1: Arrive in Goa, check-in at beach resort. Day 2: Visit Calangute Beach, water sports. Day 3: Explore Old Goa churches, spice plantation tour. Day 4: Relax at Anjuna Beach, departure.',
    status: 'suggested'
  },
  {
    id: 'bot_002',
    title: 'Himalayan Trek Adventure',
    destination: 'Manali',
    dates: '2025-04-10 to 2025-04-15',
    budget: 20000,
    duration: 6,
    generatedAt: '2025-02-18',
    itinerary: 'Day 1: Arrive in Manali. Day 2-3: Trek to Beas Kund. Day 4: Visit Solang Valley, paragliding. Day 5: Rohtang Pass visit. Day 6: Departure.',
    status: 'suggested'
  }
];

export const mockConfirmedTrips = [
  {
    id: 'conf_001',
    title: 'Kerala Backwaters',
    destination: 'Alleppey, Kerala',
    dates: '2025-03-01 to 2025-03-04',
    budget: 12000,
    duration: 4,
    confirmedAt: '2025-02-15',
    itinerary: 'Day 1: Arrive in Alleppey, houseboat check-in. Day 2: Backwater cruise, village visit. Day 3: Kayaking, local cuisine experience. Day 4: Departure.',
    status: 'confirmed',
    bookingRef: 'YS-KER-2025-001'
  }
];

// Helper functions
export const getBotPlannedTrips = () => {
  const stored = localStorage.getItem('ys_bot_planned_trips');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return mockBotPlannedTrips;
    }
  }
  return mockBotPlannedTrips;
};

export const getConfirmedTrips = () => {
  const stored = localStorage.getItem('ys_confirmed_trips');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return mockConfirmedTrips;
    }
  }
  return mockConfirmedTrips;
};

export const getTripHistory = () => {
  const stored = localStorage.getItem('ys_trip_history');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return [];
    }
  }
  return [];
};

export const saveBotPlannedTrip = (trip) => {
  const trips = getBotPlannedTrips();
  trips.push(trip);
  localStorage.setItem('ys_bot_planned_trips', JSON.stringify(trips));
};

export const confirmTrip = (tripId) => {
  const botTrips = getBotPlannedTrips();
  const trip = botTrips.find(t => t.id === tripId);
  if (trip) {
    const confirmedTrips = getConfirmedTrips();
    const confirmedTrip = {
      ...trip,
      id: `conf_${Date.now()}`,
      status: 'confirmed',
      confirmedAt: new Date().toISOString().split('T')[0],
      bookingRef: `YS-${trip.destination.substring(0, 3).toUpperCase()}-${Date.now()}`
    };
    confirmedTrips.push(confirmedTrip);
    localStorage.setItem('ys_confirmed_trips', JSON.stringify(confirmedTrips));
    
    // Remove from bot planned
    const updatedBotTrips = botTrips.filter(t => t.id !== tripId);
    localStorage.setItem('ys_bot_planned_trips', JSON.stringify(updatedBotTrips));
    return confirmedTrip;
  }
  return null;
};

