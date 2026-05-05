// routes/examapi.js
const express = require('express');
const router = express.Router();
const Exam = require('../models/Exam');
const Subject = require('../models/Subject');
const Student = require('../models/Student');
const Room = require('../models/Room');


// ==================== GET ROUTES ====================

// Get all exams with pagination and filters
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search = '',
      status,
      examType,
      course,
      semester,
      department,
      fromDate,
      toDate
    } = req.query;

    const query = {};

    // Search filter
    if (search) {
      query.$or = [
        { examName: { $regex: search, $options: 'i' } },
        { examCode: { $regex: search, $options: 'i' } },
        { subjectName: { $regex: search, $options: 'i' } }
      ];
    }

    // Status filter
    if (status) query.status = status;
    
    // Exam type filter
    if (examType) query.examType = examType;
    
    // Course filter
    if (course) query.course = course;
    
    // Semester filter
    if (semester) query.semester = parseInt(semester);
    
    // Department filter
    if (department) query.department = department;
    
    // Date range filter
    if (fromDate || toDate) {
      query.examDate = {};
      if (fromDate) query.examDate.$gte = new Date(fromDate);
      if (toDate) query.examDate.$lte = new Date(toDate);
    }

    const exams = await Exam.find(query)
      .populate('subject', 'subjectCode subjectName')
      .sort({ examDate: -1, startTime: 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Exam.countDocuments(query);

    res.json({
      success: true,
      exams,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    console.error('Error fetching exams:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get exam statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = await Exam.getStats();
    
    // Get upcoming exams count (next 7 days)
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    
    const upcomingExams = await Exam.countDocuments({
      examDate: { $gte: today, $lte: nextWeek },
      status: 'Scheduled'
    });
    
    // Get exams by month for current year
    const currentYear = today.getFullYear();
    const examsByMonth = await Exam.aggregate([
      {
        $match: {
          examDate: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31`)
          }
        }
      },
      {
        $group: {
          _id: { $month: '$examDate' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Get exams by department
    const examsByDepartment = await Exam.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      success: true,
      ...stats,
      upcomingExams,
      examsByMonth,
      examsByDepartment
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get upcoming exams (next 7 days)
router.get('/upcoming', async (req, res) => {
  try {
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    
    const exams = await Exam.find({
      examDate: { $gte: today, $lte: nextWeek },
      status: 'Scheduled'
    })
    .populate('subject', 'subjectCode subjectName')
    .sort({ examDate: 1, startTime: 1 });
    
    res.json({
      success: true,
      exams,
      count: exams.length
    });
  } catch (error) {
    console.error('Error fetching upcoming exams:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get today's exams
router.get('/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    const exams = await Exam.find({
      examDate: { $gte: today, $lt: tomorrow }
    })
    .populate('subject', 'subjectCode subjectName')
    .sort({ startTime: 1 });
    
    res.json({
      success: true,
      exams,
      count: exams.length
    });
  } catch (error) {
    console.error('Error fetching today\'s exams:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get single exam by ID
router.get('/:id', async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id)
      .populate('subject', 'subjectCode subjectName credits subjectType');
    
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    
    // Update status based on current date/time
    exam.updateStatus();
    
    res.json({
      success: true,
      exam
    });
  } catch (error) {
    console.error('Error fetching exam:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get exams by subject
router.get('/subject/:subjectId', async (req, res) => {
  try {
    const exams = await Exam.find({ subject: req.params.subjectId })
      .sort({ examDate: -1 });
    
    res.json({
      success: true,
      exams,
      count: exams.length
    });
  } catch (error) {
    console.error('Error fetching exams by subject:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get exams by course and semester
router.get('/course/:course/:semester', async (req, res) => {
  try {
    const { course, semester } = req.params;
    const exams = await Exam.find({ course, semester: parseInt(semester) })
      .populate('subject', 'subjectCode subjectName')
      .sort({ examDate: 1 });
    
    res.json({
      success: true,
      exams,
      count: exams.length
    });
  } catch (error) {
    console.error('Error fetching exams by course:', error);
    res.status(500).json({ message: error.message });
  }
});

// ==================== POST ROUTES ====================

// Create new exam
router.post('/', async (req, res) => {
  try {
    const { examCode, subject } = req.body;
    
    // Check if exam code already exists
    const existingExam = await Exam.findOne({ examCode });
    if (existingExam) {
      return res.status(400).json({ message: 'Exam code already exists' });
    }
    
    // Check if subject exists
    const subjectExists = await Subject.findById(subject);
    if (!subjectExists) {
      return res.status(404).json({ message: 'Subject not found' });
    }
    
    // Create exam
    const exam = new Exam(req.body);
    await exam.save();
    
    // Populate subject details
    await exam.populate('subject', 'subjectCode subjectName');
    
    res.status(201).json({
      success: true,
      message: 'Exam created successfully',
      exam
    });
  } catch (error) {
    console.error('Error creating exam:', error);
    res.status(400).json({ message: error.message });
  }
});

// ==================== PUT ROUTES ====================

// Update exam
router.put('/:id', async (req, res) => {
  try {
    const { examCode, subject } = req.body;
    
    // Check if exam code exists for another exam
    if (examCode) {
      const existingExam = await Exam.findOne({
        examCode,
        _id: { $ne: req.params.id }
      });
      if (existingExam) {
        return res.status(400).json({ message: 'Exam code already exists' });
      }
    }
    
    // Check if subject exists
    if (subject) {
      const subjectExists = await Subject.findById(subject);
      if (!subjectExists) {
        return res.status(404).json({ message: 'Subject not found' });
      }
    }
    
    const exam = await Exam.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('subject', 'subjectCode subjectName');
    
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    
    res.json({
      success: true,
      message: 'Exam updated successfully',
      exam
    });
  } catch (error) {
    console.error('Error updating exam:', error);
    res.status(400).json({ message: error.message });
  }
});

// Update exam status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    const exam = await Exam.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    
    res.json({
      success: true,
      message: 'Exam status updated successfully',
      exam
    });
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(400).json({ message: error.message });
  }
});

// ==================== DELETE ROUTES ====================

// Delete exam
router.delete('/:id', async (req, res) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);
    
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    
    // Also delete related groups
    await Group.deleteMany({ examId: req.params.id });
    
    res.json({
      success: true,
      message: 'Exam deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting exam:', error);
    res.status(500).json({ message: error.message });
  }
});

// Bulk delete exams
router.post('/bulk-delete', async (req, res) => {
  try {
    const { ids } = req.body;
    
    if (!ids || !ids.length) {
      return res.status(400).json({ message: 'No exam IDs provided' });
    }
    
    const result = await Exam.deleteMany({ _id: { $in: ids } });
    
    // Delete related groups
    await Group.deleteMany({ examId: { $in: ids } });
    
    res.json({
      success: true,
      message: `${result.deletedCount} exams deleted successfully`,
      count: result.deletedCount
    });
  } catch (error) {
    console.error('Error bulk deleting exams:', error);
    res.status(500).json({ message: error.message });
  }
});

// ==================== EXAM ALLOCATION ROUTES ====================

// Get eligible students for exam
router.get('/:id/eligible-students', async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    
    const students = await Student.find({
      course: exam.course,
      semester: exam.semester,
      department: exam.department,
      status: 'Active'
    });
    
    res.json({
      success: true,
      examName: exam.examName,
      totalStudents: students.length,
      students
    });
  } catch (error) {
    console.error('Error fetching eligible students:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get exam allocation status
router.get('/:id/allocation-status', async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    
    const groups = await Group.find({ examId: req.params.id });
    const allocatedGroups = groups.filter(g => g.allocationStatus === 'Allocated');
    const pendingGroups = groups.filter(g => g.allocationStatus === 'Pending');
    
    res.json({
      success: true,
      examName: exam.examName,
      groupsGenerated: exam.groupsGenerated,
      roomsAllocated: exam.roomsAllocated,
      totalGroups: groups.length,
      allocatedGroups: allocatedGroups.length,
      pendingGroups: pendingGroups.length,
      allocatedRooms: exam.allocatedRooms || []
    });
  } catch (error) {
    console.error('Error fetching allocation status:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;