// Mock data for recent activities
// This file provides sample data structure until backend is available
// localStorage keys: 'ys_recent_activities', 'ys_confirmed_trips', 'ys_bot_planned_trips'

export const mockRecentActivities = [
  {
    id: 'act_001',
    title: 'Rishikesh Spiritual Trip',
    dates: '2025-02-10 to 2025-02-12',
    planned_budget: 8000,
    actual_cost: 9200,
    transport: ['Train', 'Local Auto'],
    places_visited: [
      {
        name: 'Triveni Ghat',
        note: 'Evening aarti was mesmerizing',
        img: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      },
      {
        name: 'Neer Garh Waterfall',
        note: 'Short hike, beautiful views',
        img: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      },
      {
        name: 'Laxman Jhula',
        note: 'Historic suspension bridge',
        img: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      }
    ],
    summary: 'Planned 3-day spiritual retreat; visited temples, joined yoga session; returned one day late due to train delay. Overall experience was peaceful and rejuvenating.',
    cost_breakdown: {
      transport: 3200,
      lodging: 3500,
      food: 1800,
      activities: 700
    },
    rating: 4.5,
    feedback: 'Great spiritual experience. The yoga session was the highlight.'
  },
  {
    id: 'act_002',
    title: 'Mumbai to Delhi Flights',
    dates: '2025-01-15 to 2025-01-18',
    planned_budget: 15000,
    actual_cost: 14200,
    transport: ['Flight', 'Metro', 'Taxi'],
    places_visited: [
      {
        name: 'Red Fort',
        note: 'Historical monument visit',
        img: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73a6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      },
      {
        name: 'India Gate',
        note: 'Evening walk',
        img: 'https://images.unsplash.com/photo-1539650116574-75c0c6d73a6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      }
    ],
    summary: 'Business trip to Delhi. Flight was on time, hotel was comfortable. Managed to visit a few historical sites in spare time.',
    cost_breakdown: {
      transport: 8500,
      lodging: 4200,
      food: 1200,
      activities: 300
    },
    rating: 4.2,
    feedback: 'Smooth trip, good connectivity.'
  },
  {
    id: 'act_003',
    title: 'Kerala Houseboats',
    dates: '2024-12-20 to 2024-12-23',
    planned_budget: 12000,
    actual_cost: 11800,
    transport: ['Flight', 'Local Boat'],
    places_visited: [
      {
        name: 'Alleppey Backwaters',
        note: 'Overnight houseboat stay',
        img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      },
      {
        name: 'Vembanad Lake',
        note: 'Sunset cruise',
        img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
      }
    ],
    summary: 'Relaxing houseboat experience in Kerala backwaters. The food was excellent, and the scenery was breathtaking. Perfect for unwinding.',
    cost_breakdown: {
      transport: 6000,
      lodging: 4000,
      food: 1500,
      activities: 300
    },
    rating: 4.8,
    feedback: 'Highly recommend for nature lovers. The houseboat experience was unique.'
  }
];

// Helper function to get activities from localStorage or return mock data
export const getRecentActivities = () => {
  const stored = localStorage.getItem('ys_recent_activities');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return mockRecentActivities;
    }
  }
  return mockRecentActivities;
};

// Helper function to save activities
export const saveRecentActivities = (activities) => {
  localStorage.setItem('ys_recent_activities', JSON.stringify(activities));
};

