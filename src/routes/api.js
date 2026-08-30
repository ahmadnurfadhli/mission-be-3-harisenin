const express = require('express');
const router = express.Router();

// Controllers
const { register, login, verifyEmail } = require('../controllers/authController');
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getCourseReviews,
  addCourseReview
} = require('../controllers/courseController');
const { uploadFile } = require('../controllers/uploadController');

// Middlewares & Services
const authMiddleware = require('../middlewares/authMiddleware');
const upload = require('../services/uploadService');

// ==============================================================================
// 1. AUTHENTICATION & EMAIL VERIFICATION ROUTES
// ==============================================================================
// POST /register - Register user, hash password, send verification email
router.post('/register', register);

// POST /login - Authenticate user & return JWT token
router.post('/login', login);

// GET /verify-email - Verify user email with token query parameter
router.get('/verify-email', verifyEmail);

// ==============================================================================
// 2. COURSE ROUTES (PROTECTED BY JWT AUTH MIDDLEWARE)
// ==============================================================================
// GET /course - List courses with search, topic, and sortBy filters (Protected)
router.get('/course', authMiddleware, getAllCourses);
router.get('/courses', authMiddleware, getAllCourses);

// GET /course/:id - Get course details
router.get('/course/:id', getCourseById);
router.get('/courses/:id', getCourseById);

// Course Management (Create, Update, Delete)
router.post('/course', authMiddleware, createCourse);
router.post('/courses', authMiddleware, createCourse);
router.put('/course/:id', authMiddleware, updateCourse);
router.put('/courses/:id', authMiddleware, updateCourse);
router.delete('/course/:id', authMiddleware, deleteCourse);
router.delete('/courses/:id', authMiddleware, deleteCourse);

// Course Reviews
router.get('/course/:id/reviews', getCourseReviews);
router.get('/courses/:id/reviews', getCourseReviews);
router.post('/course/:id/reviews', authMiddleware, addCourseReview);
router.post('/courses/:id/reviews', authMiddleware, addCourseReview);

// ==============================================================================
// 3. FILE UPLOAD SERVICE ROUTE
// ==============================================================================
// POST /upload - Upload a single image file via multipart form-data (field: 'file')
router.post('/upload', upload.single('file'), uploadFile);

module.exports = router;
