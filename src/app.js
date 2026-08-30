require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Route imports
const apiRoutes = require('./routes/api');
const categoryRoutes = require('./routes/categoryRoutes');
const tutorRoutes = require('./routes/tutorRoutes');
const courseRoutes = require('./routes/courseRoutes');
const moduleRoutes = require('./routes/moduleRoutes');
const orderRoutes = require('./routes/orderRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploaded files
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Root Health & API Information Endpoint
app.get('/', (req, res, next) => {
  // If the request accepts json or is an API check
  res.status(200).json({
    status: 'success',
    message: 'Welcome to EduCourse / videobelajar RESTful API Backend',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /register (or /api/register)',
        login: 'POST /login (or /api/login)',
        verifyEmail: 'GET /verify-email?token=... (or /api/verify-email)'
      },
      courses: 'GET /course (or /api/courses) [Protected with Bearer token]',
      upload: 'POST /upload (or /api/upload) [Multipart field: file]',
      categories: '/api/categories',
      tutors: '/api/tutors',
      modules: '/api/modules',
      orders: '/api/orders',
      users: '/api/users'
    }
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'EduCourse API server is healthy and running',
    timestamp: new Date().toISOString()
  });
});

// Mount Central API Routes (Auth, Courses, Uploads)
app.use('/api', apiRoutes);
app.use('/', apiRoutes);

// Mount Entity Modular Routes
app.use('/api/categories', categoryRoutes);
app.use('/api/tutors', tutorRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/modules', moduleRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Cannot find ${req.method} ${req.originalUrl} on this server`,
    data: null
  });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'production' ? null : err.stack
  });
});

// Start Server if launched directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`EduCourse API Server running on port ${PORT}`);
    console.log(`Base URL: http://localhost:${PORT}`);
  });
}

module.exports = app;
