const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUserCourses,
  enrollUserCourse,
  updateUserCourseProgress,
  getUserReviews
} = require('../controllers/userController');

// User CRUD
router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

// User Courses & Progress
router.get('/:id/courses', getUserCourses);
router.post('/:id/courses', enrollUserCourse);
router.put('/:id/courses/:courseId/progress', updateUserCourseProgress);

// User Reviews
router.get('/:id/reviews', getUserReviews);

module.exports = router;
