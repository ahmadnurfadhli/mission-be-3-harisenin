const db = require('../config/db');

// GET all categories with course count
const getAllCategories = async (req, res) => {
  try {
    const [categories] = await db.query(`
      SELECT 
        cc.category_id,
        cc.name,
        cc.created_at,
        COUNT(c.course_id) AS total_courses
      FROM course_category cc
      LEFT JOIN course c ON cc.category_id = c.category_id
      GROUP BY cc.category_id
      ORDER BY cc.category_id ASC;
    `);

    return res.status(200).json({
      status: 'success',
      message: 'Course categories fetched successfully',
      data: categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch course categories',
      error: error.message
    });
  }
};

// GET single category by ID with associated courses
const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const [categories] = await db.query(
      `SELECT * FROM course_category WHERE category_id = ?`,
      [id]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Category with ID ${id} not found`,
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
        t.name AS tutor_name
      FROM course c
      JOIN tutor t ON c.tutor_id = t.tutor_id
      WHERE c.category_id = ?`,
      [id]
    );

    const categoryData = {
      ...categories[0],
      courses
    };

    return res.status(200).json({
      status: 'success',
      message: 'Category detail fetched successfully',
      data: categoryData
    });
  } catch (error) {
    console.error('Error fetching category by ID:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch category detail',
      error: error.message
    });
  }
};

// POST create new category
const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Category name is required',
        data: null
      });
    }

    const [result] = await db.query(
      `INSERT INTO course_category (name) VALUES (?)`,
      [name.trim()]
    );

    const [newCategory] = await db.query(
      `SELECT * FROM course_category WHERE category_id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      status: 'success',
      message: 'Course category created successfully',
      data: newCategory[0]
    });
  } catch (error) {
    console.error('Error creating category:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to create course category',
      error: error.message
    });
  }
};

// PUT update category by ID
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Category name is required',
        data: null
      });
    }

    const [existing] = await db.query(
      `SELECT * FROM course_category WHERE category_id = ?`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Category with ID ${id} not found`,
        data: null
      });
    }

    await db.query(
      `UPDATE course_category SET name = ? WHERE category_id = ?`,
      [name.trim(), id]
    );

    const [updatedCategory] = await db.query(
      `SELECT * FROM course_category WHERE category_id = ?`,
      [id]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Course category updated successfully',
      data: updatedCategory[0]
    });
  } catch (error) {
    console.error('Error updating category:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update course category',
      error: error.message
    });
  }
};

// DELETE category by ID
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query(
      `SELECT * FROM course_category WHERE category_id = ?`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Category with ID ${id} not found`,
        data: null
      });
    }

    // Check if category has associated courses
    const [courses] = await db.query(
      `SELECT course_id FROM course WHERE category_id = ?`,
      [id]
    );

    if (courses.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete category that currently has courses assigned to it',
        data: null
      });
    }

    await db.query(`DELETE FROM course_category WHERE category_id = ?`, [id]);

    return res.status(200).json({
      status: 'success',
      message: 'Course category deleted successfully',
      data: { category_id: parseInt(id, 10) }
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete course category',
      error: error.message
    });
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory
};
