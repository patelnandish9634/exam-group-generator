// routes/rooms.js
const express = require('express');
const router = express.Router();
const Room = require('../models/Room');

// Get all rooms
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', floor, roomType, status } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { roomNumber: { $regex: search, $options: 'i' } },
        { floor: { $regex: search, $options: 'i' } }
      ];
    }
    if (floor) query.floor = floor;
    if (roomType) query.roomType = roomType;
    if (status) query.status = status;

    const rooms = await Room.find(query)
      .sort({ roomNumber: 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    const total = await Room.countDocuments(query);

    res.json({ rooms, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get stats
router.get('/stats', async (req, res) => {
  try {
    const total = await Room.countDocuments();
    const available = await Room.countDocuments({ status: 'Available' });
    const booked = await Room.countDocuments({ status: 'Booked' });
    const maintenance = await Room.countDocuments({ status: 'Maintenance' });
    const totalCapacity = await Room.aggregate([{ $group: { _id: null, total: { $sum: '$capacity' } } }]);
    
    res.json({ total, available, booked, maintenance, totalCapacity: totalCapacity[0]?.total || 0 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get available rooms
router.get('/available', async (req, res) => {
  try {
    const rooms = await Room.find({ status: 'Available' }).sort({ capacity: 1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create room
router.post('/', async (req, res) => {
  try {
    const existing = await Room.findOne({ roomNumber: req.body.roomNumber });
    if (existing) return res.status(400).json({ message: 'Room number already exists' });
    const room = new Room(req.body);
    await room.save();
    res.status(201).json(room);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update room
router.put('/:id', async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete room
router.delete('/:id', async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json({ message: 'Room deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bulk delete
router.post('/bulk-delete', async (req, res) => {
  try {
    await Room.deleteMany({ _id: { $in: req.body.ids } });
    res.json({ message: `${req.body.ids.length} rooms deleted` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Import rooms
router.post('/import', async (req, res) => {
  try {
    const rooms = req.body.rooms.map(r => ({ ...r, status: r.status || 'Available' }));
    const result = await Room.insertMany(rooms);
    res.json({ message: `${result.length} rooms imported`, count: result.length });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;