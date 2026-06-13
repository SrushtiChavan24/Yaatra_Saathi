const Flight = require('../models/Flight');
const Hotel = require('../models/Hotel');
const Train = require('../models/Train');
const Bus = require('../models/Bus');
const Destination = require('../models/Destination');
const fs = require('fs');
const path = require('path');

// Generic CRUD operations for all data types
const getAllItems = async (req, res) => {
  try {
    const { type } = req.params;
    const { page = 1, limit = 50, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let Model;
    let query = {};

    switch (type) {
      case 'flights':
        Model = Flight;
        if (search) {
          query.$or = [
            { airline: { $regex: search, $options: 'i' } },
            { from: { $regex: search, $options: 'i' } },
            { to: { $regex: search, $options: 'i' } }
          ];
        }
        break;
      case 'hotels':
        Model = Hotel;
        if (search) {
          query.$or = [
            { name: { $regex: search, $options: 'i' } },
            { city: { $regex: search, $options: 'i' } },
            { location: { $regex: search, $options: 'i' } }
          ];
        }
        break;
      case 'trains':
        Model = Train;
        if (search) {
          query.$or = [
            { trainName: { $regex: search, $options: 'i' } },
            { from: { $regex: search, $options: 'i' } },
            { to: { $regex: search, $options: 'i' } }
          ];
        }
        break;
      case 'buses':
        Model = Bus;
        if (search) {
          query.$or = [
            { operator: { $regex: search, $options: 'i' } },
            { from: { $regex: search, $options: 'i' } },
            { to: { $regex: search, $options: 'i' } }
          ];
        }
        break;
      case 'destinations':
        Model = Destination;
        if (search) {
          query.$or = [
            { name: { $regex: search, $options: 'i' } },
            { location: { $regex: search, $options: 'i' } }
          ];
        }
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid data type'
        });
    }

    const items = await Model.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Model.countDocuments(query);

    res.json({
      success: true,
      items,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching items',
      error: error.message
    });
  }
};

// Create item
const createItem = async (req, res) => {
  try {
    const { type } = req.params;
    const data = req.body;

    let Model;
    let newItem;

    switch (type) {
      case 'flights':
        Model = Flight;
        newItem = new Model({
          airline: data.airline,
          flightNumber: data.flightNumber,
          from: data.from,
          to: data.to,
          departureTime: data.departureTime,
          arrivalTime: data.arrivalTime,
          duration: data.duration,
          price: data.price,
          stops: data.stops || 0,
          aircraft: data.aircraft,
          class: data.class || 'Economy',
          available: data.available !== false
        });
        break;
      case 'hotels':
        Model = Hotel;
        newItem = new Model({
          name: data.name,
          location: data.location,
          city: data.city,
          price: data.price,
          rating: data.rating || 4.0,
          amenities: data.amenities || [],
          available: data.available !== false,
          rooms: data.rooms || 50,
          roomsAvailable: data.rooms || 50
        });
        break;
      case 'trains':
        Model = Train;
        newItem = new Model({
          trainName: data.trainName,
          trainNumber: data.trainNumber,
          from: data.from,
          to: data.to,
          departureTime: data.departureTime,
          arrivalTime: data.arrivalTime,
          duration: data.duration,
          price: data.price,
          class: data.class || 'AC 3 Tier',
          available: data.available !== false,
          seatsAvailable: data.seatsAvailable || 50
        });
        break;
      case 'buses':
        Model = Bus;
        newItem = new Model({
          operator: data.operator,
          from: data.from,
          to: data.to,
          departureTime: data.departureTime,
          arrivalTime: data.arrivalTime,
          duration: data.duration,
          price: data.price,
          type: data.type || 'AC Sleeper',
          available: data.available !== false,
          seatsAvailable: data.seatsAvailable || 40
        });
        break;
      case 'destinations':
        Model = Destination;
        newItem = new Model({
          name: data.name,
          location: data.location,
          duration: data.duration,
          price: data.price,
          includes: data.includes || [],
          description: data.description || '',
          available: data.available !== false,
          rating: data.rating || 4.0
        });
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid data type'
        });
    }

    await newItem.save();

    // Update JSON file
    await updateJSONFile(type);

    res.status(201).json({
      success: true,
      message: `${type.slice(0, -1)} created successfully`,
      item: newItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating item',
      error: error.message
    });
  }
};

// Update item
const updateItem = async (req, res) => {
  try {
    const { type, id } = req.params;
    const data = req.body;

    let Model;
    switch (type) {
      case 'flights':
        Model = Flight;
        break;
      case 'hotels':
        Model = Hotel;
        break;
      case 'trains':
        Model = Train;
        break;
      case 'buses':
        Model = Bus;
        break;
      case 'destinations':
        Model = Destination;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid data type'
        });
    }

    const item = await Model.findByIdAndUpdate(id, data, { new: true });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    // Update JSON file
    await updateJSONFile(type);

    res.json({
      success: true,
      message: `${type.slice(0, -1)} updated successfully`,
      item
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating item',
      error: error.message
    });
  }
};

// Delete item
const deleteItem = async (req, res) => {
  try {
    const { type, id } = req.params;

    let Model;
    switch (type) {
      case 'flights':
        Model = Flight;
        break;
      case 'hotels':
        Model = Hotel;
        break;
      case 'trains':
        Model = Train;
        break;
      case 'buses':
        Model = Bus;
        break;
      case 'destinations':
        Model = Destination;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid data type'
        });
    }

    const item = await Model.findByIdAndDelete(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    // Update JSON file
    await updateJSONFile(type);

    res.json({
      success: true,
      message: `${type.slice(0, -1)} deleted successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting item',
      error: error.message
    });
  }
};

// Helper function to update JSON files
const updateJSONFile = async (type) => {
  try {
    let Model;
    let filename;

    switch (type) {
      case 'flights':
        Model = Flight;
        filename = 'flights.json';
        break;
      case 'hotels':
        Model = Hotel;
        filename = 'hotels.json';
        break;
      case 'trains':
        Model = Train;
        filename = 'trains.json';
        break;
      case 'buses':
        Model = Bus;
        filename = 'buses.json';
        break;
      case 'destinations':
        Model = Destination;
        filename = 'destinations.json';
        break;
      default:
        return;
    }

    const items = await Model.find({});
    const dataDir = path.join(__dirname, '..', 'data');
    const filePath = path.join(dataDir, filename);

    // Convert MongoDB documents to JSON format
    const jsonData = items.map(item => {
      const obj = item.toObject();
      delete obj._id;
      delete obj.__v;
      delete obj.createdAt;
      delete obj.updatedAt;
      return obj;
    });

    fs.writeFileSync(filePath, JSON.stringify(jsonData, null, 2), 'utf8');
  } catch (error) {
    console.error(`Error updating JSON file for ${type}:`, error);
  }
};

module.exports = {
  getAllItems,
  createItem,
  updateItem,
  deleteItem
};

