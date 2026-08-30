const db = require('../config/db');

// GET all tutors with course counts
const getAllTutors = async (req, res) => {
  try {
    const [tutors] = await db.query(`
      SELECT 
        t.tutor_id,
        t.name,
        t.role_title,
        t.avatar_url,
        t.created_at,
        COUNT(c.course_id) AS total_courses
      FROM tutor t
      LEFT JOIN course c ON t.tutor_id = c.tutor_id
      GROUP BY t.tutor_id
      ORDER BY t.tutor_id ASC;
    `);

    return res.status(200).json({
      status: 'success',
      message: 'Tutors fetched successfully',
      data: tutors
    });
  } catch (error) {
    console.error('Error fetching tutors:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch tutors',
      error: error.message
    });
  }
};

// GET single tutor by ID with courses taught
const getTutorById = async (req, res) => {
  try {
    const { id } = req.params;

    const [tutors] = await db.query(
      `SELECT * FROM tutor WHERE tutor_id = ?`,
      [id]
    );

    if (tutors.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Tutor with ID ${id} not found`,
        data: null
      });
    }

    const [courses] = await db.query(
      `SELECT 
        c.course_id,
        c.title,
        c.short_description,
        c.thumbnail_url,
        c.price,
        c.discount_price,
        c.total_duration_minutes,
        c.language,
        c.is_published,
        cc.name AS category_name
      FROM course c
      JOIN course_category cc ON c.category_id = cc.category_id
      WHERE c.tutor_id = ?`,
      [id]
    );

    const tutorData = {
      ...tutors[0],
      courses
    };

    return res.status(200).json({
      status: 'success',
      message: 'Tutor detail fetched successfully',
      data: tutorData
    });
  } catch (error) {
    console.error('Error fetching tutor by ID:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch tutor detail',
      error: error.message
    });
  }
};

// POST create new tutor
const createTutor = async (req, res) => {
  try {
    const { name, role_title, avatar_url } = req.body;

    if (!name || !role_title) {
      return res.status(400).json({
        status: 'error',
        message: 'Name and role_title are required fields',
        data: null
      });
    }

    const [result] = await db.query(
      `INSERT INTO tutor (name, role_title, avatar_url) VALUES (?, ?, ?)`,
      [name.trim(), role_title.trim(), avatar_url || null]
    );

    const [newTutor] = await db.query(
      `SELECT * FROM tutor WHERE tutor_id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      status: 'success',
      message: 'Tutor created successfully',
      data: newTutor[0]
    });
  } catch (error) {
    console.error('Error creating tutor:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to create tutor',
      error: error.message
    });
  }
};

// PUT update tutor by ID
const updateTutor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, role_title, avatar_url } = req.body;

    if (!name || !role_title) {
      return res.status(400).json({
        status: 'error',
        message: 'Name and role_title are required fields',
        data: null
      });
    }

    const [existing] = await db.query(
      `SELECT * FROM tutor WHERE tutor_id = ?`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Tutor with ID ${id} not found`,
        data: null
      });
    }

    await db.query(
      `UPDATE tutor SET name = ?, role_title = ?, avatar_url = ? WHERE tutor_id = ?`,
      [name.trim(), role_title.trim(), avatar_url !== undefined ? avatar_url : existing[0].avatar_url, id]
    );

    const [updatedTutor] = await db.query(
      `SELECT * FROM tutor WHERE tutor_id = ?`,
      [id]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Tutor updated successfully',
      data: updatedTutor[0]
    });
  } catch (error) {
    console.error('Error updating tutor:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update tutor',
      error: error.message
    });
  }
};

// DELETE tutor by ID
const deleteTutor = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      `SELECT * FROM tutor WHERE tutor_id = ?`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Tutor with ID ${id} not found`,
        data: null
      });
    }

    const [courses] = await db.query(
      `SELECT course_id FROM course WHERE tutor_id = ?`,
      [id]
    );

    if (courses.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete tutor who currently has courses assigned to them',
        data: null
      });
    }

    await db.query(`DELETE FROM tutor WHERE tutor_id = ?`, [id]);

    return res.status(200).json({
      status: 'success',
      message: 'Tutor deleted successfully',
      data: { tutor_id: parseInt(id, 10) }
    });
  } catch (error) {
    console.error('Error deleting tutor:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete tutor',
      error: error.message
    });
  }
};

module.exports = {
  getAllTutors,
  getTutorById,
  createTutor,
  updateTutor,
  deleteTutor
};
