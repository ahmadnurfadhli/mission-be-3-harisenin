const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getCourseReviews,
  addCourseReview
} = require('../controllers/courseController');

router.get('/', authMiddleware, getAllCourses);
router.get('/:id', getCourseById);
router.post('/', authMiddleware, createCourse);
router.put('/:id', authMiddleware, updateCourse);
router.delete('/:id', authMiddleware, deleteCourse);
router.get('/:id/reviews', getCourseReviews);
router.post('/:id/reviews', authMiddleware, addCourseReview);

module.exports = router;
