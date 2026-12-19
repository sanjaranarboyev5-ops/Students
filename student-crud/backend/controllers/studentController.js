const crypto = require('crypto');

// In-memory store (no database)
const students = [
  {
    id: 'stu-1001',
    firstName: 'Emma',
    lastName: 'Johnson',
    age: 20,
    email: 'emma.johnson@university.edu',
    phone: '+1 (555) 234-5678',
    group: 'CS-101',
  },
  {
    id: 'stu-1002',
    firstName: 'Liam',
    lastName: 'Martinez',
    age: 21,
    email: 'liam.martinez@university.edu',
    phone: '+1 (555) 345-6789',
    group: 'CS-102',
  },
  {
    id: 'stu-1003',
    firstName: 'Sophia',
    lastName: 'Chen',
    age: 19,
    email: 'sophia.chen@university.edu',
    phone: '+1 (555) 456-7890',
    group: 'SE-201',
  },
  {
    id: 'stu-1004',
    firstName: 'Noah',
    lastName: 'Williams',
    age: 22,
    email: 'noah.williams@university.edu',
    phone: '+1 (555) 567-8901',
    group: 'DS-301',
  },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Generates a unique student ID using Node's built-in crypto module.
 */
const generateStudentId = () => `stu-${crypto.randomBytes(4).toString('hex')}`;

/**
 * Normalizes and validates incoming student fields.
 * Returns { errors, data }.
 */
const validateStudentPayload = (payload, excludeId = null) => {
  const errors = [];

  const firstName = typeof payload.firstName === 'string' ? payload.firstName.trim() : '';
  const lastName = typeof payload.lastName === 'string' ? payload.lastName.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  const group = typeof payload.group === 'string' ? payload.group.trim() : '';
  const parsedAge = Number(payload.age);

  if (!firstName || firstName.length < 2) {
    errors.push('First name is required (minimum 2 characters).');
  }
  if (!lastName || lastName.length < 2) {
    errors.push('Last name is required (minimum 2 characters).');
  }
  if (!Number.isInteger(parsedAge) || parsedAge < 15 || parsedAge > 100) {
    errors.push('Age must be a whole number between 15 and 100.');
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.push('A valid email address is required.');
  } else {
    const duplicate = students.find(
      (student) => student.email.toLowerCase() === email && student.id !== excludeId
    );
    if (duplicate) {
      errors.push('A student with this email already exists.');
    }
  }
  if (!phone || phone.length < 5) {
    errors.push('Phone number is required (minimum 5 characters).');
  }
  if (!group) {
    errors.push('Group is required.');
  }

  return {
    errors,
    data: {
      firstName,
      lastName,
      age: parsedAge,
      email,
      phone,
      group,
    },
  };
};

// GET /api/students
const getAllStudents = (req, res) => {
  const { search } = req.query;

  if (typeof search === 'string' && search.trim() !== '') {
    const term = search.trim().toLowerCase();
    const filtered = students.filter((student) => {
      const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
      return (
        student.firstName.toLowerCase().includes(term) ||
        student.lastName.toLowerCase().includes(term) ||
        fullName.includes(term)
      );
    });
    return res.status(200).json(filtered);
  }

  return res.status(200).json(students);
};

// GET /api/students/:id
const getStudentById = (req, res) => {
  const student = students.find((item) => item.id === req.params.id);
  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }
  return res.status(200).json(student);
};

// POST /api/students
const createStudent = (req, res) => {
  const { errors, data } = validateStudentPayload(req.body || {});
  if (errors.length > 0) {
    return res.status(400).json({
      message: errors[0],
      errors,
    });
  }

  const newStudent = {
    id: generateStudentId(),
    ...data,
  };

  students.unshift(newStudent);
  return res.status(201).json(newStudent);
};

// PUT /api/students/:id
const updateStudent = (req, res) => {
  const index = students.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Student not found' });
  }

  const incoming = req.body && typeof req.body === 'object' ? req.body : {};
  const mergedPayload = {
    firstName: incoming.firstName !== undefined ? incoming.firstName : students[index].firstName,
    lastName: incoming.lastName !== undefined ? incoming.lastName : students[index].lastName,
    age: incoming.age !== undefined ? incoming.age : students[index].age,
    email: incoming.email !== undefined ? incoming.email : students[index].email,
    phone: incoming.phone !== undefined ? incoming.phone : students[index].phone,
    group: incoming.group !== undefined ? incoming.group : students[index].group,
  };

  const { errors, data } = validateStudentPayload(mergedPayload, req.params.id);
  if (errors.length > 0) {
    return res.status(400).json({
      message: errors[0],
      errors,
    });
  }

  const updatedStudent = {
    id: students[index].id,
    ...data,
  };

  students[index] = updatedStudent;
  return res.status(200).json(updatedStudent);
};

// DELETE /api/students/:id
const deleteStudent = (req, res) => {
  const index = students.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Student not found' });
  }

  const [deletedStudent] = students.splice(index, 1);
  return res.status(200).json({
    message: 'Student deleted successfully',
    student: deletedStudent,
  });
};

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
