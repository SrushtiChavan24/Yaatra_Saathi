const axios = require('axios');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// NOTE: Hotelbeds API typically requires both an API key and a signature (Api-Key and X-Signature)
// or other auth. The user supplied an API key string; this controller will use it in the
// 'Api-Key' header by default. Prefer setting HOTELBEDS_API_KEY in environment variables.

const HOTELBEDS_API_KEY = process.env.HOTELBEDS_API_KEY || '67f61e66262de65d9c484183b4d98014';
const HOTELBEDS_API_SECRET = process.env.HOTELBEDS_API_SECRET || '';

const createHotelbedsSignature = () => {
  const timestamp = Math.round(Date.now() / 1000);
  const seed = `${HOTELBEDS_API_KEY}${HOTELBEDS_API_SECRET}${timestamp}`;
  const signature = crypto.createHash('sha256').update(seed).digest('hex');
  return { signature, timestamp };
};

// Helper: try multiple paths to extract a value
const getFirst = (obj, paths) => {
  for (const p of paths) {
    const parts = p.split('.');
    let cur = obj;
    let ok = true;
    for (const part of parts) {
      if (cur == null) {
        ok = false;
        break;
      }
      cur = cur[part];
    }
    if (ok && cur !== undefined) return cur;
  }
  return undefined;
};

const normalizeHotel = (raw) => {
  const id = getFirst(raw, ['code', 'hotelCode', 'hotelId', 'id']);
  const name = getFirst(raw, ['name', 'hotelName', 'description.content', 'description']);
  const city = getFirst(raw, ['destination.name', 'address.city', 'city', 'zone']);
  const address = getFirst(raw, ['address.content', 'address.line1', 'address']);

  // Images: Hotelbeds often returns images array with {path}
  let images = [];
  const rawImages = getFirst(raw, ['images', 'images.image', 'image', 'images[0]']) || raw.images;
  if (Array.isArray(rawImages)) {
    images = rawImages.map(img => img.path || img.url || img).filter(Boolean);
  } else if (rawImages && typeof rawImages === 'object') {
    // try to collect values
    images = Object.values(rawImages).map(v => (v && v.path) || v).filter(Boolean);
  }

  // Price: try several common locations
  let price = getFirst(raw, ['minRate', 'price.amount', 'rooms.0.rates.0.net', 'rooms.0.rates.0.price.amount', 'rates.0.net']);
  const currency = getFirst(raw, ['rooms.0.rates.0.currency', 'price.currency', 'currency', 'rates.0.currency']) || getFirst(raw, ['currency']);

  // rating and amenities
  const rating = getFirst(raw, ['category.stars', 'category', 'rating', 'score']);
  const amenities = getFirst(raw, ['facilities', 'amenities', 'services']) || [];

  // Ensure primitives
  const mapped = {
    id: id || (name ? name.replace(/\s+/g, '-').toLowerCase() : undefined),
    name: typeof name === 'string' ? name : (name && name.content) || JSON.stringify(name),
    city: city || '',
    address: address || '',
    images: images || [],
    price: price || null,
    currency: currency || null,
    rating: rating || null,
    amenities: Array.isArray(amenities) ? amenities : (amenities ? [amenities] : [])
  };

  return mapped;
};

const loadFallbackHotels = (location) => {
  try {
    const dataPath = path.join(__dirname, '..', 'data', 'hotels.json');
    if (!fs.existsSync(dataPath)) return [];
    const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    if (!Array.isArray(raw)) return [];
    if (!location) return raw;
    const locLower = location.toLowerCase();
    return raw.filter(
      (h) =>
        h.city?.toLowerCase().includes(locLower) ||
        h.location?.toLowerCase().includes(locLower) ||
        h.name?.toLowerCase().includes(locLower)
    );
  } catch (e) {
    console.error('Error loading fallback hotels:', e.message);
    return [];
  }
};

exports.searchHotels = async (req, res) => {
  try {
    const { location, checkIn, checkOut, guests } = req.body || {};

    // Build a basic query. Hotelbeds has various endpoints and parameters; adjust as needed.
    const params = {};
    if (location) params.name = location;
    if (checkIn) params.checkIn = checkIn;
    if (checkOut) params.checkOut = checkOut;
    if (guests) params.occupancy = guests;

    // If Hotelbeds secret not configured, use local JSON fallback directly
    if (!HOTELBEDS_API_SECRET) {
      console.warn('HOTELBEDS_API_SECRET not set, using local hotels.json as fallback');
      const localHotels = loadFallbackHotels(location);
      const results = localHotels.map((h) => ({
        id: h.id,
        name: h.name,
        city: h.city,
        address: h.location,
        images: [],
        price: h.price,
        currency: 'INR',
        rating: h.rating,
        amenities: h.amenities || []
      }));
      return res.json({ success: true, results, source: 'local' });
    }

    const headers = {
      'Api-Key': HOTELBEDS_API_KEY,
      'Accept': 'application/json'
    };

    const { signature } = createHotelbedsSignature();
    headers['X-Signature'] = signature;

    const url = process.env.HOTELBEDS_API_URL || 'https://api.test.hotelbeds.com/hotel-api/1.0/hotels';

    const response = await axios.get(url, { headers, params, timeout: 15000 });

    const raw = response.data || {};
    let hotelsArray = [];

    if (Array.isArray(raw.hotels)) {
      hotelsArray = raw.hotels;
    } else if (raw.hotels && Array.isArray(raw.hotels.hotels)) {
      hotelsArray = raw.hotels.hotels;
    } else if (Array.isArray(raw.hotelsSummary)) {
      hotelsArray = raw.hotelsSummary;
    } else if (Array.isArray(raw.results)) {
      hotelsArray = raw.results;
    } else if (Array.isArray(raw)) {
      hotelsArray = raw;
    } else if (raw.hotel) {
      hotelsArray = Array.isArray(raw.hotel) ? raw.hotel : [raw.hotel];
    }

    const results = hotelsArray.map(normalizeHotel);

    return res.json({ success: true, results, raw });
  } catch (error) {
    console.error('hotelController.searchHotels error:', error?.response?.data || error.message || error);
    const message = (error?.response?.data && JSON.stringify(error.response.data)) || error.message || 'Unknown error';
    return res.status(500).json({ success: false, message: 'Error fetching hotels from Hotelbeds', error: message });
  }
};
