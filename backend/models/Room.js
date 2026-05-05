// models/Room.js
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
    max: 200
  },
  floor: {
    type: String,
    required: true,
    trim: true
  },
  roomType: {
    type: String,
    required: true,
    enum: ['Lecture Hall', 'Laboratory', 'Auditorium', 'Smart Classroom', 'Seminar Hall']
  },
  status: {
    type: String,
    enum: ['Available', 'Booked', 'Maintenance'],
    default: 'Available'
  },
  // For exam allocation tracking
  currentAllocation: {
    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam'
    },
    examName: String,
    examDate: Date,
    allocatedGroups: [String],
    totalStudents: Number
  }
}, {
  timestamps: true
});

// Index for search
roomSchema.index({ roomNumber: 1, floor: 1 });

module.exports = mongoose.model('Room', roomSchema);