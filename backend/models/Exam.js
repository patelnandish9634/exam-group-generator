// models/Exam.js
const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  // Core Fields
  examName: {
    type: String,
    required: true,
    trim: true
  },
  examCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  subjectCode: {
    type: String,
    required: true
  },
  subjectName: {
    type: String,
    required: true
  },
  
  // Date and Time
  examDate: {
    type: Date,
    required: true
  },
  startTime: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  endTime: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  duration: {
    type: Number,
    required: true,
    min: 30,
    max: 480
  },
  
  // Academic Details
  semester: {
    type: Number,
    required: true,
    min: 1,
    max: 8
  },
  course: {
    type: String,
    required: true,
    enum: ['B.Tech', 'M.Tech', 'B.Sc', 'M.Sc', 'BCA', 'MCA', 'Diploma']
  },
  department: {
    type: String,
    required: true,
    enum: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 'Information Technology']
  },
  
  // Marks
  totalMarks: {
    type: Number,
    required: true,
    min: 10,
    max: 500
  },
  passingMarks: {
    type: Number,
    required: true,
    min: 0
  },
  
  // Exam Type and Status
  examType: {
    type: String,
    required: true,
    enum: ['Final', 'Mid-Term', 'Preliminary', 'Quiz', 'Practical', 'Viva', 'Internal']
  },
  status: {
    type: String,
    enum: ['Draft', 'Scheduled', 'Ongoing', 'Completed', 'Cancelled'],
    default: 'Draft'
  },
  
  // Additional Fields
  description: {
    type: String,
    trim: true
  },
  instructions: {
    type: String,
    trim: true
  },
  
  // Statistics
  totalStudents: {
    type: Number,
    default: 0
  },
  totalGroups: {
    type: Number,
    default: 0
  },
  groupsGenerated: {
    type: Boolean,
    default: false
  },
  seatingArranged: {
    type: Boolean,
    default: false
  },
  hallAllocated: {
    type: Boolean,
    default: false
  },
  
  // Results
  resultsPublished: {
    type: Boolean,
    default: false
  },
  resultSummary: {
    totalAppeared: Number,
    totalPassed: Number,
    totalFailed: Number,
    highestMarks: Number,
    lowestMarks: Number,
    averageMarks: Number
  },
  
  // Allocation Details
  allocatedRooms: [{
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room'
    },
    roomNumber: String,
    capacity: Number,
    allocatedGroups: [String],
    totalStudents: Number
  }]
  
}, {
  timestamps: true
});

// Indexes for better performance
examSchema.index({ examCode: 1 });
examSchema.index({ subject: 1 });
examSchema.index({ examDate: 1 });
examSchema.index({ status: 1 });
examSchema.index({ semester: 1, department: 1 });
examSchema.index({ course: 1 });

// Virtual for exam duration in hours
examSchema.virtual('durationHours').get(function() {
  return this.duration / 60;
});

// Method to check if exam is upcoming
examSchema.methods.isUpcoming = function() {
  return new Date(this.examDate) > new Date();
};

// Method to check if exam is today
examSchema.methods.isToday = function() {
  const today = new Date().toDateString();
  const examDay = new Date(this.examDate).toDateString();
  return today === examDay;
};

// Method to check if exam is ongoing
examSchema.methods.isOngoing = function() {
  const now = new Date();
  const examDateTime = new Date(this.examDate);
  const examStart = new Date(`${this.examDate.toDateString()} ${this.startTime}`);
  const examEnd = new Date(`${this.examDate.toDateString()} ${this.endTime}`);
  
  return now >= examStart && now <= examEnd;
};

// Method to update status based on date/time
examSchema.methods.updateStatus = function() {
  const now = new Date();
  const examDateTime = new Date(this.examDate);
  const examStart = new Date(`${this.examDate.toDateString()} ${this.startTime}`);
  const examEnd = new Date(`${this.examDate.toDateString()} ${this.endTime}`);
  
  if (this.status === 'Cancelled') return;
  
  if (now > examEnd) {
    this.status = 'Completed';
  } else if (now >= examStart && now <= examEnd) {
    this.status = 'Ongoing';
  } else if (now < examStart) {
    this.status = 'Scheduled';
  }
  
  return this.status;
};

// Pre-save middleware to auto-update subject details
examSchema.pre('save', async function(next) {
  if (this.isModified('subject')) {
    const Subject = mongoose.model('Subject');
    const subject = await Subject.findById(this.subject);
    if (subject) {
      this.subjectCode = subject.subjectCode;
      this.subjectName = subject.subjectName;
    }
  }
  next();
});

// Pre-save middleware to calculate duration
examSchema.pre('save', function(next) {
  if (this.startTime && this.endTime) {
    const start = this.startTime.split(':');
    const end = this.endTime.split(':');
    const startMinutes = parseInt(start[0]) * 60 + parseInt(start[1]);
    const endMinutes = parseInt(end[0]) * 60 + parseInt(end[1]);
    this.duration = endMinutes - startMinutes;
  }
  next();
});

// Static method to get exam statistics
examSchema.statics.getStats = async function() {
  const total = await this.countDocuments();
  const scheduled = await this.countDocuments({ status: 'Scheduled' });
  const ongoing = await this.countDocuments({ status: 'Ongoing' });
  const completed = await this.countDocuments({ status: 'Completed' });
  const draft = await this.countDocuments({ status: 'Draft' });
  const cancelled = await this.countDocuments({ status: 'Cancelled' });
  
  return {
    total,
    scheduled,
    ongoing,
    completed,
    draft,
    cancelled
  };
};

module.exports = mongoose.model('Exam', examSchema);