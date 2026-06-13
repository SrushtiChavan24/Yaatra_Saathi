# Data Format Guide

## 📁 JSON Data Files Location

All data files are located in: `backend/data/`

- `flights.json` - Flight data
- `hotels.json` - Hotel data
- `trains.json` - Train data
- `buses.json` - Bus data
- `destinations.json` - Destination/travel package data

## 📋 Data Formats

### Flights (`flights.json`)

```json
{
  "id": "FL001",
  "airline": "IndiGo",
  "flightNumber": "6E-201",
  "from": "Pune",
  "to": "Goa",
  "departureTime": "08:00",
  "arrivalTime": "09:45",
  "duration": "1h 45m",
  "price": 2800,
  "stops": 0,
  "aircraft": "A320",
  "class": "Economy",
  "available": true
}
```

### Hotels (`hotels.json`)

```json
{
  "id": "HT001",
  "name": "Grand Hotel Goa",
  "location": "Goa",
  "city": "Goa",
  "price": 3500,
  "rating": 4.5,
  "amenities": ["WiFi", "Pool", "Spa", "Restaurant"],
  "available": true,
  "rooms": 50
}
```

### Trains (`trains.json`)

```json
{
  "id": "TR001",
  "trainName": "Rajdhani Express",
  "trainNumber": "12951",
  "from": "Mumbai",
  "to": "Delhi",
  "departureTime": "16:25",
  "arrivalTime": "08:15",
  "duration": "15h 50m",
  "price": 2500,
  "class": "AC 3 Tier",
  "available": true
}
```

### Buses (`buses.json`)

```json
{
  "id": "BS001",
  "operator": "Volvo Multi-Axle",
  "from": "Mumbai",
  "to": "Pune",
  "departureTime": "08:00",
  "arrivalTime": "11:30",
  "duration": "3h 30m",
  "price": 500,
  "type": "AC Sleeper",
  "available": true
}
```

### Destinations (`destinations.json`)

```json
{
  "id": "DST001",
  "name": "Goa Beach Package",
  "location": "Goa",
  "duration": "3 Days",
  "price": 8500,
  "includes": ["Hotel Stay", "Beach Activities", "Local Transport", "Breakfast"],
  "description": "Experience the beautiful beaches of Goa",
  "available": true
}
```

## 🗄️ MongoDB Document Formats

### Flight Document

```javascript
{
  _id: ObjectId("..."),
  airline: "IndiGo",
  flightNumber: "6E-201",
  from: "Pune",
  to: "Goa",
  departureTime: "08:00",
  arrivalTime: "09:45",
  duration: "1h 45m",
  price: 2800,
  stops: 0,
  aircraft: "A320",
  class: "Economy",
  available: true,
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

### Hotel Document

```javascript
{
  _id: ObjectId("..."),
  name: "Grand Hotel Goa",
  location: "Goa",
  city: "Goa",
  price: 3500,
  rating: 4.5,
  amenities: ["WiFi", "Pool", "Spa", "Restaurant"],
  available: true,
  rooms: 50,
  roomsAvailable: 50,
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

### Train Document

```javascript
{
  _id: ObjectId("..."),
  trainName: "Rajdhani Express",
  trainNumber: "12951",
  from: "Mumbai",
  to: "Delhi",
  departureTime: "16:25",
  arrivalTime: "08:15",
  duration: "15h 50m",
  price: 2500,
  class: "AC 3 Tier",
  available: true,
  seatsAvailable: 50,
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

### Bus Document

```javascript
{
  _id: ObjectId("..."),
  operator: "Volvo Multi-Axle",
  from: "Mumbai",
  to: "Pune",
  departureTime: "08:00",
  arrivalTime: "11:30",
  duration: "3h 30m",
  price: 500,
  type: "AC Sleeper",
  available: true,
  seatsAvailable: 40,
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

### Destination Document

```javascript
{
  _id: ObjectId("..."),
  name: "Goa Beach Package",
  location: "Goa",
  duration: "3 Days",
  price: 8500,
  includes: ["Hotel Stay", "Beach Activities", "Local Transport", "Breakfast"],
  description: "Experience the beautiful beaches of Goa",
  available: true,
  rating: 4.0,
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

## 🔄 Seeding Data

### Using Seed Script

```bash
cd backend
node seed.js
```

This will:
1. Load data from JSON files
2. Clear existing collections
3. Insert new data into MongoDB

### Manual Insertion

You can also manually insert data:

1. **Using MongoDB Compass:**
   - Connect to your database
   - Select collection (flights, hotels, trains, buses, destinations)
   - Click "Insert Document"
   - Paste JSON document

2. **Using MongoDB Shell:**
   ```javascript
   use yaatra_saathi
   db.flights.insertOne({
     airline: "IndiGo",
     flightNumber: "6E-201",
     from: "Pune",
     to: "Goa",
     departureTime: "08:00",
     arrivalTime: "09:45",
     duration: "1h 45m",
     price: 2800,
     stops: 0,
     aircraft: "A320",
     class: "Economy",
     available: true
   })
   ```

## 📝 Adding More Data

### To add more flights:
1. Edit `backend/data/flights.json`
2. Add new flight objects to the array
3. Run `node seed.js` to update database

### To add more hotels:
1. Edit `backend/data/hotels.json`
2. Add new hotel objects to the array
3. Run `node seed.js` to update database

### Same process for trains, buses, and destinations

## 🔍 Querying Data

### Find flights from Pune to Goa:
```javascript
db.flights.find({ from: "Pune", to: "Goa", available: true })
```

### Find hotels in Goa:
```javascript
db.hotels.find({ city: "Goa", available: true })
```

### Find trains from Mumbai to Delhi:
```javascript
db.trains.find({ from: "Mumbai", to: "Delhi", available: true })
```

## ⚠️ Important Notes

1. **ID Format:** Use consistent ID format (FL001, HT001, TR001, BS001, DST001)
2. **Prices:** Always in INR (₹)
3. **Times:** Use 24-hour format (HH:MM)
4. **Available:** Set to `false` to disable booking
5. **Required Fields:** All fields shown in examples are required

## 🚀 Best Practices

1. **Keep JSON files updated** - They serve as the source of truth
2. **Run seed script regularly** - After adding new data
3. **Validate data** - Ensure all required fields are present
4. **Use consistent naming** - City names, operators, etc.
5. **Test after seeding** - Verify data appears correctly in the app

