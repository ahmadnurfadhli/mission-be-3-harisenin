const db = require('../config/db');

// GET all courses with category, tutor info, rating, and enrollment count
// Supports query filters: search (title or description LIKE), topic (WHERE category_id = ?), sortBy (price_asc, price_desc, latest)
const getAllCourses = async (req, res) => {
  try {
    const { category_id, topic, search, is_published, sort_by, sortBy } = req.query;

    let query = `
      SELECT 
        c.course_id,
        c.category_id,
        cc.name AS category_name,
        c.tutor_id,
        t.name AS tutor_name,
        t.role_title AS tutor_role,
        t.avatar_url AS tutor_avatar,
        c.title,
        c.short_description,
        c.description,
        c.thumbnail_url,
        c.price,
        c.discount_price,
        c.total_duration_minutes,
        c.language,
        c.is_published,
        c.created_at,
        c.updated_at,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS average_rating,
        COUNT(DISTINCT r.review_id) AS total_reviews,
        COUNT(DISTINCT uc.user_course_id) AS total_enrolled
      FROM course c
      JOIN course_category cc ON c.category_id = cc.category_id
      JOIN tutor t ON c.tutor_id = t.tutor_id
      LEFT JOIN review r ON c.course_id = r.course_id
      LEFT JOIN user_course uc ON c.course_id = uc.course_id
      WHERE 1=1
    `;

    const params = [];

    // Filter by topic / category_id
    const selectedTopic = topic || category_id;
    if (selectedTopic !== undefined && selectedTopic !== '') {
      query += ` AND c.category_id = ?`;
      params.push(selectedTopic);
    }

    if (is_published !== undefined) {
      query += ` AND c.is_published = ?`;
      params.push(is_published === 'true' || is_published === '1' ? 1 : 0);
    }

    // Filter by search query (LIKE on course title or description)
    if (search && search.trim() !== '') {
      const searchTerm = `%${search.trim()}%`;
      query += ` AND (c.title LIKE ? OR c.description LIKE ? OR c.short_description LIKE ?)`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ` GROUP BY c.course_id`;

    // Dynamic SQL ORDER BY
    const activeSort = sortBy || sort_by;
    if (activeSort === 'price_asc') {
      query += ` ORDER BY COALESCE(c.discount_price, c.price) ASC`;
    } else if (activeSort === 'price_desc') {
      query += ` ORDER BY COALESCE(c.discount_price, c.price) DESC`;
    } else if (activeSort === 'latest') {
      query += ` ORDER BY c.created_at DESC`;
    } else if (activeSort === 'rating') {
      query += ` ORDER BY average_rating DESC`;
    } else if (activeSort === 'popular') {
      query += ` ORDER BY total_enrolled DESC`;
    } else {
      query += ` ORDER BY c.created_at DESC`;
    }

    const [courses] = await db.query(query, params);

    return res.status(200).json({
      status: 'success',
      message: 'Courses fetched successfully',
      total: courses.length,
      data: courses
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch courses',
      error: error.message
    });
  }
};

// GET course by ID with detailed modules, materials, pretest, and reviews
const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Fetch course details with category and tutor
    const [courses] = await db.query(`
      SELECT 
        c.course_id,
        c.category_id,
        cc.name AS category_name,
        c.tutor_id,
        t.name AS tutor_name,
        t.role_title AS tutor_role,
        t.avatar_url AS tutor_avatar,
        c.title,
        c.short_description,
        c.description,
        c.thumbnail_url,
        c.price,
        c.discount_price,
        c.total_duration_minutes,
        c.language,
        c.is_published,
        c.created_at,
        c.updated_at,
        COALESCE(ROUND(AVG(r.rating), 1), 0) AS average_rating,
        COUNT(DISTINCT r.review_id) AS total_reviews,
        COUNT(DISTINCT uc.user_course_id) AS total_enrolled
      FROM course c
      JOIN course_category cc ON c.category_id = cc.category_id
      JOIN tutor t ON c.tutor_id = t.tutor_id
      LEFT JOIN review r ON c.course_id = r.course_id
      LEFT JOIN user_course uc ON c.course_id = uc.course_id
      WHERE c.course_id = ?
      GROUP BY c.course_id;
    `, [id]);

    if (courses.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Course with ID ${id} not found`,
        data: null
      });
    }

    const course = courses[0];

    // 2. Fetch pretest
    const [pretests] = await db.query(`
      SELECT pretest_id, title, total_questions, passing_score, created_at
      FROM pretest
      WHERE course_id = ?;
    `, [id]);

    // 3. Fetch modules and nested materials
    const [modules] = await db.query(`
      SELECT module_id, title, order_sequence, created_at
      FROM module
      WHERE course_id = ?
      ORDER BY order_sequence ASC;
    `, [id]);

    for (const mod of modules) {
      const [materials] = await db.query(`
        SELECT 
          material_id,
          title,
          material_type,
          video_url,
          reading_content,
          duration_minutes,
          total_questions,
          order_sequence,
          created_at
        FROM material
        WHERE module_id = ?
        ORDER BY order_sequence ASC;
      `, [mod.module_id]);
      mod.materials = materials;
    }

    // 4. Fetch recent reviews with user information
    const [reviews] = await db.query(`
      SELECT 
        r.review_id,
        r.rating,
        r.comment,
        r.created_at,
        u.id AS user_id,
        u.fullname AS user_fullname,
        u.email AS user_email
      FROM review r
      JOIN user u ON r.user_id = u.id
      WHERE r.course_id = ?
      ORDER BY r.created_at DESC;
    `, [id]);

    const fullCourseData = {
      ...course,
      pretest: pretests.length > 0 ? pretests[0] : null,
      modules,
      reviews
    };

    return res.status(200).json({
      status: 'success',
      message: 'Course detail fetched successfully',
      data: fullCourseData
    });
  } catch (error) {
    console.error('Error fetching course by ID:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch course detail',
      error: error.message
    });
  }
};

// POST create course
const createCourse = async (req, res) => {
  try {
    const {
      category_id,
      tutor_id,
      title,
      short_description,
      description,
      thumbnail_url,
      price,
      discount_price,
      total_duration_minutes,
      language,
      is_published
    } = req.body;

    // Validate required fields
    if (
      !category_id ||
      !tutor_id ||
      !title ||
      !short_description ||
      !description ||
      !thumbnail_url ||
      price === undefined ||
      total_duration_minutes === undefined ||
      !language
    ) {
      return res.status(400).json({
        status: 'error',
        message: 'Missing required fields: category_id, tutor_id, title, short_description, description, thumbnail_url, price, total_duration_minutes, language',
        data: null
      });
    }

    // Verify category exists
    const [categories] = await db.query('SELECT category_id FROM course_category WHERE category_id = ?', [category_id]);
    if (categories.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: `Category with ID ${category_id} does not exist`,
        data: null
      });
    }

    // Verify tutor exists
    const [tutors] = await db.query('SELECT tutor_id FROM tutor WHERE tutor_id = ?', [tutor_id]);
    if (tutors.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: `Tutor with ID ${tutor_id} does not exist`,
        data: null
      });
    }

    const [result] = await db.query(`
      INSERT INTO course (
        category_id,
        tutor_id,
        title,
        short_description,
        description,
        thumbnail_url,
        price,
        discount_price,
        total_duration_minutes,
        language,
        is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    `, [
      category_id,
      tutor_id,
      title.trim(),
      short_description.trim(),
      description.trim(),
      thumbnail_url.trim(),
      price,
      discount_price !== undefined ? discount_price : null,
      total_duration_minutes,
      language.trim(),
      is_published ? 1 : 0
    ]);

    const [newCourse] = await db.query('SELECT * FROM course WHERE course_id = ?', [result.insertId]);

    return res.status(201).json({
      status: 'success',
      message: 'Course created successfully',
      data: newCourse[0]
    });
  } catch (error) {
    console.error('Error creating course:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to create course',
      error: error.message
    });
  }
};

// PUT update course
const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      category_id,
      tutor_id,
      title,
      short_description,
      description,
      thumbnail_url,
      price,
      discount_price,
      total_duration_minutes,
      language,
      is_published
    } = req.body;

    const [existing] = await db.query('SELECT * FROM course WHERE course_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Course with ID ${id} not found`,
        data: null
      });
    }

    const current = existing[0];

    // If category_id provided, verify
    if (category_id) {
      const [cat] = await db.query('SELECT category_id FROM course_category WHERE category_id = ?', [category_id]);
      if (cat.length === 0) {
        return res.status(400).json({
          status: 'error',
          message: `Category with ID ${category_id} does not exist`,
          data: null
        });
      }
    }

    // If tutor_id provided, verify
    if (tutor_id) {
      const [tut] = await db.query('SELECT tutor_id FROM tutor WHERE tutor_id = ?', [tutor_id]);
      if (tut.length === 0) {
        return res.status(400).json({
          status: 'error',
          message: `Tutor with ID ${tutor_id} does not exist`,
          data: null
        });
      }
    }

    await db.query(`
      UPDATE course SET
        category_id = ?,
        tutor_id = ?,
        title = ?,
        short_description = ?,
        description = ?,
        thumbnail_url = ?,
        price = ?,
        discount_price = ?,
        total_duration_minutes = ?,
        language = ?,
        is_published = ?
      WHERE course_id = ?;
    `, [
      category_id !== undefined ? category_id : current.category_id,
      tutor_id !== undefined ? tutor_id : current.tutor_id,
      title !== undefined ? title.trim() : current.title,
      short_description !== undefined ? short_description.trim() : current.short_description,
      description !== undefined ? description.trim() : current.description,
      thumbnail_url !== undefined ? thumbnail_url.trim() : current.thumbnail_url,
      price !== undefined ? price : current.price,
      discount_price !== undefined ? discount_price : current.discount_price,
      total_duration_minutes !== undefined ? total_duration_minutes : current.total_duration_minutes,
      language !== undefined ? language.trim() : current.language,
      is_published !== undefined ? (is_published ? 1 : 0) : current.is_published,
      id
    ]);

    const [updatedCourse] = await db.query('SELECT * FROM course WHERE course_id = ?', [id]);

    return res.status(200).json({
      status: 'success',
      message: 'Course updated successfully',
      data: updatedCourse[0]
    });
  } catch (error) {
    console.error('Error updating course:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update course',
      error: error.message
    });
  }
};

// DELETE course
const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query('SELECT course_id FROM course WHERE course_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Course with ID ${id} not found`,
        data: null
      });
    }

    await db.query('DELETE FROM course WHERE course_id = ?', [id]);

    return res.status(200).json({
      status: 'success',
      message: 'Course deleted successfully',
      data: { course_id: parseInt(id, 10) }
    });
  } catch (error) {
    console.error('Error deleting course:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete course',
      error: error.message
    });
  }
};

// GET reviews for a course
const getCourseReviews = async (req, res) => {
  try {
    const { id } = req.params;

    const [reviews] = await db.query(`
      SELECT 
        r.review_id,
        r.rating,
        r.comment,
        r.created_at,
        u.id AS user_id,
        u.fullname AS user_fullname,
        u.email AS user_email
      FROM review r
      JOIN user u ON r.user_id = u.id
      WHERE r.course_id = ?
      ORDER BY r.created_at DESC;
    `, [id]);

    return res.status(200).json({
      status: 'success',
      message: 'Course reviews fetched successfully',
      total: reviews.length,
      data: reviews
    });
  } catch (error) {
    console.error('Error fetching course reviews:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch course reviews',
      error: error.message
    });
  }
};

// POST add review for a course
const addCourseReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { user_id, rating, comment } = req.body;

    if (!user_id || rating === undefined || !comment) {
      return res.status(400).json({
        status: 'error',
        message: 'user_id, rating (1-5), and comment are required',
        data: null
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        status: 'error',
        message: 'Rating must be an integer between 1 and 5',
        data: null
      });
    }

    // Verify course exists
    const [courses] = await db.query('SELECT course_id FROM course WHERE course_id = ?', [id]);
    if (courses.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Course with ID ${id} not found`,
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

    const [result] = await db.query(`
      INSERT INTO review (user_id, course_id, rating, comment)
      VALUES (?, ?, ?, ?);
    `, [user_id, id, rating, comment.trim()]);

    const [newReview] = await db.query(`
      SELECT 
        r.review_id,
        r.rating,
        r.comment,
        r.created_at,
        u.user_id,
        u.fullname AS user_fullname,
        u.email AS user_email
      FROM review r
      JOIN user u ON r.user_id = u.user_id
      WHERE r.review_id = ?;
    `, [result.insertId]);

    return res.status(201).json({
      status: 'success',
      message: 'Review added successfully',
      data: newReview[0]
    });
  } catch (error) {
    console.error('Error adding review:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to add review',
      error: error.message
    });
  }
};

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getCourseReviews,
  addCourseReview
};
