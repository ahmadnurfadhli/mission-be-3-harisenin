const bcrypt = require('bcrypt');
const db = require('../config/db');

// GET all users
const getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT 
        id,
        id AS user_id,
        fullname,
        username,
        email,
        gender,
        phone_number,
        is_verified,
        created_at,
        updated_at
      FROM user
      ORDER BY id ASC;
    `);

    return res.status(200).json({
      status: 'success',
      message: 'Users fetched successfully',
      total: users.length,
      data: users
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};

// GET single user by ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const [users] = await db.query(`
      SELECT 
        id,
        id AS user_id,
        fullname,
        username,
        email,
        gender,
        phone_number,
        is_verified,
        created_at,
        updated_at
      FROM user
      WHERE id = ?;
    `, [id]);

    if (users.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `User with ID ${id} not found`,
        data: null
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'User profile fetched successfully',
      data: users[0]
    });
  } catch (error) {
    console.error('Error fetching user by ID:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch user',
      error: error.message
    });
  }
};

// POST create / register user
const createUser = async (req, res) => {
  try {
    const { fullname, username, email, gender, phone_number, password } = req.body;

    if (!fullname || !email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'fullname, email, and password are required',
        data: null
      });
    }

    const genUsername = username ? username.trim() : email.split('@')[0];

    // Check email uniqueness
    const [existing] = await db.query('SELECT id FROM user WHERE email = ? OR username = ?', [email.trim(), genUsername]);
    if (existing.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: `Email or username is already registered`,
        data: null
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(`
      INSERT INTO user (fullname, username, email, gender, phone_number, password, is_verified)
      VALUES (?, ?, ?, ?, ?, ?, 1);
    `, [
      fullname.trim(),
      genUsername,
      email.trim(),
      gender ? gender.trim() : null,
      phone_number ? phone_number.trim() : null,
      hashedPassword
    ]);

    const [newUser] = await db.query(`
      SELECT id, id AS user_id, fullname, username, email, gender, phone_number, is_verified, created_at, updated_at
      FROM user WHERE id = ?;
    `, [result.insertId]);

    return res.status(201).json({
      status: 'success',
      message: 'User created successfully',
      data: newUser[0]
    });
  } catch (error) {
    console.error('Error creating user:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to create user',
      error: error.message
    });
  }
};

// PUT update user
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullname, username, email, gender, phone_number, password } = req.body;

    const [existing] = await db.query('SELECT * FROM user WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `User with ID ${id} not found`,
        data: null
      });
    }

    const current = existing[0];

    // If email is being changed, check uniqueness
    if (email && email.trim() !== current.email) {
      const [emailCheck] = await db.query('SELECT id FROM user WHERE email = ? AND id != ?', [email.trim(), id]);
      if (emailCheck.length > 0) {
        return res.status(400).json({
          status: 'error',
          message: `Email ${email} is already taken by another user`,
          data: null
        });
      }
    }

    let updatedPassword = current.password;
    if (password && password.trim() !== '') {
      updatedPassword = await bcrypt.hash(password, 10);
    }

    await db.query(`
      UPDATE user SET
        fullname = ?,
        username = ?,
        email = ?,
        gender = ?,
        phone_number = ?,
        password = ?
      WHERE id = ?;
    `, [
      fullname !== undefined ? fullname.trim() : current.fullname,
      username !== undefined ? username.trim() : current.username,
      email !== undefined ? email.trim() : current.email,
      gender !== undefined ? gender.trim() : current.gender,
      phone_number !== undefined ? phone_number.trim() : current.phone_number,
      updatedPassword,
      id
    ]);

    const [updatedUser] = await db.query(`
      SELECT id, id AS user_id, fullname, username, email, gender, phone_number, is_verified, created_at, updated_at
      FROM user WHERE id = ?;
    `, [id]);

    return res.status(200).json({
      status: 'success',
      message: 'User updated successfully',
      data: updatedUser[0]
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update user',
      error: error.message
    });
  }
};

// DELETE user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query('SELECT id FROM user WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `User with ID ${id} not found`,
        data: null
      });
    }

    await db.query('DELETE FROM user WHERE id = ?', [id]);

    return res.status(200).json({
      status: 'success',
      message: 'User deleted successfully',
      data: { user_id: parseInt(id, 10), id: parseInt(id, 10) }
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete user',
      error: error.message
    });
  }
};

// GET all enrolled courses for a user
const getUserCourses = async (req, res) => {
  try {
    const { id } = req.params;

    const [users] = await db.query('SELECT id FROM user WHERE id = ?', [id]);
    if (users.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `User with ID ${id} not found`,
        data: null
      });
    }

    const [userCourses] = await db.query(`
      SELECT 
        uc.user_course_id,
        uc.user_id,
        uc.course_id,
        c.title AS course_title,
        c.thumbnail_url AS course_thumbnail,
        c.total_duration_minutes,
        t.name AS tutor_name,
        cc.name AS category_name,
        uc.completed_modules,
        uc.progress_percentage,
        uc.status,
        uc.certificate_url,
        uc.enrolled_at,
        uc.last_accessed_at
      FROM user_course uc
      JOIN course c ON uc.course_id = c.course_id
      JOIN tutor t ON c.tutor_id = t.tutor_id
      JOIN course_category cc ON c.category_id = cc.category_id
      WHERE uc.user_id = ?
      ORDER BY uc.last_accessed_at DESC;
    `, [id]);

    return res.status(200).json({
      status: 'success',
      message: 'User enrolled courses fetched successfully',
      total: userCourses.length,
      data: userCourses
    });
  } catch (error) {
    console.error('Error fetching user courses:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch user enrolled courses',
      error: error.message
    });
  }
};

// POST enroll user in a course
const enrollUserCourse = async (req, res) => {
  try {
    const { id: user_id } = req.params;
    const { course_id } = req.body;

    if (!course_id) {
      return res.status(400).json({
        status: 'error',
        message: 'course_id is required to enroll',
        data: null
      });
    }

    // Verify user exists
    const [users] = await db.query('SELECT id FROM user WHERE id = ?', [user_id]);
    if (users.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `User with ID ${user_id} not found`,
        data: null
      });
    }

    // Verify course exists
    const [courses] = await db.query('SELECT course_id FROM course WHERE course_id = ?', [course_id]);
    if (courses.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Course with ID ${course_id} not found`,
        data: null
      });
    }

    // Check if already enrolled
    const [existing] = await db.query(
      'SELECT user_course_id FROM user_course WHERE user_id = ? AND course_id = ?',
      [user_id, course_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'User is already enrolled in this course',
        data: existing[0]
      });
    }

    const [result] = await db.query(`
      INSERT INTO user_course (
        user_id,
        course_id,
        completed_modules,
        progress_percentage,
        status
      ) VALUES (?, ?, 0, 0, 'in_progress');
    `, [user_id, course_id]);

    const [newEnrollment] = await db.query(
      'SELECT * FROM user_course WHERE user_course_id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      status: 'success',
      message: 'User successfully enrolled in course',
      data: newEnrollment[0]
    });
  } catch (error) {
    console.error('Error enrolling user in course:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to enroll user in course',
      error: error.message
    });
  }
};

// PUT update user course progress
const updateUserCourseProgress = async (req, res) => {
  try {
    const { id: user_id, courseId: course_id } = req.params;
    const { completed_modules, progress_percentage, status, certificate_url } = req.body;

    const [existing] = await db.query(
      'SELECT * FROM user_course WHERE user_id = ? AND course_id = ?',
      [user_id, course_id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Enrollment for user ${user_id} and course ${course_id} not found`,
        data: null
      });
    }

    const current = existing[0];

    const updatedStatus = status || (progress_percentage === 100 ? 'completed' : current.status);
    const updatedCertificate = certificate_url || (updatedStatus === 'completed' && !current.certificate_url ? `https://videobelajar.id/certificates/CERT-${user_id}-${course_id}.pdf` : current.certificate_url);

    await db.query(`
      UPDATE user_course SET
        completed_modules = ?,
        progress_percentage = ?,
        status = ?,
        certificate_url = ?,
        last_accessed_at = NOW()
      WHERE user_id = ? AND course_id = ?;
    `, [
      completed_modules !== undefined ? completed_modules : current.completed_modules,
      progress_percentage !== undefined ? progress_percentage : current.progress_percentage,
      updatedStatus,
      updatedCertificate,
      user_id,
      course_id
    ]);

    const [updated] = await db.query(
      'SELECT * FROM user_course WHERE user_id = ? AND course_id = ?',
      [user_id, course_id]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Course progress updated successfully',
      data: updated[0]
    });
  } catch (error) {
    console.error('Error updating course progress:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update course progress',
      error: error.message
    });
  }
};

// GET all reviews by a user
const getUserReviews = async (req, res) => {
  try {
    const { id } = req.params;

    const [reviews] = await db.query(`
      SELECT 
        r.review_id,
        r.course_id,
        c.title AS course_title,
        r.rating,
        r.comment,
        r.created_at
      FROM review r
      JOIN course c ON r.course_id = c.course_id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC;
    `, [id]);

    return res.status(200).json({
      status: 'success',
      message: 'User reviews fetched successfully',
      total: reviews.length,
      data: reviews
    });
  } catch (error) {
    console.error('Error fetching user reviews:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch user reviews',
      error: error.message
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getUserCourses,
  enrollUserCourse,
  updateUserCourseProgress,
  getUserReviews
};
