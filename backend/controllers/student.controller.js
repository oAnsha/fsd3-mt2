const mongoose = require('mongoose');
const Student = require('../models/Student');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/students - Register a new student
const registerStudent = async (req, res, next) => {
  try {
    const { studentName, rollNumber, email, department, year } = req.body;

    const missingFields = [];
    if (!studentName || !String(studentName).trim()) missingFields.push('studentName');
    if (!rollNumber || !String(rollNumber).trim()) missingFields.push('rollNumber');
    if (!email || !String(email).trim()) missingFields.push('email');
    if (!department || !String(department).trim()) missingFields.push('department');
    if (year === undefined || year === null || !String(year).trim()) {
      missingFields.push('year');
    }

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `Missing required fields: ${missingFields.join(', ')}`,
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedRoll = String(rollNumber).trim().toUpperCase();

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid email address',
      });
    }

    // Prevent duplicate roll numbers and emails
    const existingStudent = await Student.findOne({
      $or: [{ rollNumber: normalizedRoll }, { email: normalizedEmail }],
    });

    if (existingStudent) {
      if (existingStudent.rollNumber === normalizedRoll) {
        return res.status(400).json({
          message: 'A student with this roll number is already registered',
        });
      }
      return res.status(400).json({
        message: 'A student with this email address is already registered',
      });
    }

    const student = new Student({
      studentName: String(studentName).trim(),
      rollNumber: normalizedRoll,
      email: normalizedEmail,
      department: String(department).trim(),
      year: String(year).trim(),
    });

    const savedStudent = await student.save();
    return res.status(201).json(savedStudent);
  } catch (error) {
    next(error);
  }
};

// GET /api/students - Fetch all registered students
const getAllStudents = async (req, res, next) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    return res.status(200).json(students);
  } catch (error) {
    next(error);
  }
};

// GET /api/students/:id - Fetch a single student by ID
const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.status(200).json(student);
  } catch (error) {
    next(error);
  }
};

// PUT /api/students/:id - Update student information
const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }

    const allowedFields = [
      'studentName',
      'rollNumber',
      'email',
      'department',
      'year',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'No valid fields provided for update',
      });
    }

    if (updates.rollNumber !== undefined) {
      updates.rollNumber = String(updates.rollNumber).trim().toUpperCase();
    }

    if (updates.email !== undefined) {
      updates.email = String(updates.email).trim().toLowerCase();
      if (!EMAIL_REGEX.test(updates.email)) {
        return res.status(400).json({
          message: 'Please provide a valid email address',
        });
      }
    }

    if (updates.year !== undefined) {
      updates.year = String(updates.year).trim();
    }

    // Check duplicates against other student records
    const conflictConditions = [];
    if (updates.rollNumber) {
      conflictConditions.push({ rollNumber: updates.rollNumber });
    }
    if (updates.email) {
      conflictConditions.push({ email: updates.email });
    }

    if (conflictConditions.length > 0) {
      const existing = await Student.findOne({
        _id: { $ne: id },
        $or: conflictConditions,
      });

      if (existing) {
        if (updates.rollNumber && existing.rollNumber === updates.rollNumber) {
          return res.status(400).json({
            message: 'Another student with this roll number is already registered',
          });
        }
        return res.status(400).json({
          message: 'Another student with this email address is already registered',
        });
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.status(200).json(updatedStudent);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/students/:id - Delete a student
const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid student ID format' });
    }

    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.status(200).json({
      message: 'Student deleted successfully',
      deletedStudent,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
