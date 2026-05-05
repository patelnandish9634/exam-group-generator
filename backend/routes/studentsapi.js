const express = require('express');
const router = express.Router();
const Student = require('../models/Student');

// Get all students with pagination and filters
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search = '',
      course,
      semester,
      department,
      status 
    } = req.query;

    const query = {};

    // Search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { enrollmentNo: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Filters
    if (course) query.course = course;
    if (semester) query.semester = parseInt(semester);
    if (department) query.department = department;
    if (status) query.status = status;

    const students = await Student.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Student.countDocuments(query);

    res.json({
      students,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get student stats
router.get('/stats', async (req, res) => {
  try {
    const total = await Student.countDocuments();
    const active = await Student.countDocuments({ status: 'Active' });
    const inactive = await Student.countDocuments({ status: 'Inactive' });
    
    res.json({
      total,
      active,
      inactive
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single student
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create student
router.post('/', async (req, res) => {
  try {
    // Check if enrollment number already exists
    const existingEnrollment = await Student.findOne({ enrollmentNo: req.body.enrollmentNo });
    if (existingEnrollment) {
      return res.status(400).json({ message: 'Enrollment number already exists' });
    }

    // Check if email already exists
    const existingEmail = await Student.findOne({ email: req.body.email });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const student = new Student(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update student
router.put('/:id', async (req, res) => {
  try {
    // Check if enrollment number exists for another student
    if (req.body.enrollmentNo) {
      const existingEnrollment = await Student.findOne({
        enrollmentNo: req.body.enrollmentNo,
        _id: { $ne: req.params.id }
      });
      if (existingEnrollment) {
        return res.status(400).json({ message: 'Enrollment number already exists' });
      }
    }

    // Check if email exists for another student
    if (req.body.email) {
      const existingEmail = await Student.findOne({
        email: req.body.email,
        _id: { $ne: req.params.id }
      });
      if (existingEmail) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.json(student);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update student status
router.patch('/:id/status', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.json(student);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete student
router.delete('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Bulk delete students
router.post('/bulk-delete', async (req, res) => {
  try {
    const { ids } = req.body;
    await Student.deleteMany({ _id: { $in: ids } });
    res.json({ message: `${ids.length} students deleted successfully` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Import students
router.post('/import', async (req, res) => {
  try {
    const { students } = req.body;
    
    // Validate and prepare data
    const validStudents = students.map(s => ({
      enrollmentNo: s.enrollmentNo,
      name: s.name,
      email: s.email,
      course: s.course,
      semester: parseInt(s.semester) || 1,
      department: s.department,
      phone: s.phone,
      address: s.address || '',
      admissionYear: s.admissionYear || '',
      status: s.status || 'Active'
    }));

    // Check for duplicates
    const enrollments = validStudents.map(s => s.enrollmentNo);
    const existingStudents = await Student.find({
      enrollmentNo: { $in: enrollments }
    });

    if (existingStudents.length > 0) {
      return res.status(400).json({
        message: `Duplicate enrollment numbers found: ${existingStudents.map(s => s.enrollmentNo).join(', ')}`
      });
    }

    const result = await Student.insertMany(validStudents);
    res.status(201).json({ 
      message: `${result.length} students imported successfully`,
      count: result.length 
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;