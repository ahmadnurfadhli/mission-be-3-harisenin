const db = require('../config/db');

// GET all modules (optionally filter by course_id)
const getAllModules = async (req, res) => {
  try {
    const { course_id } = req.query;

    let query = `
      SELECT 
        m.module_id,
        m.course_id,
        c.title AS course_title,
        m.title,
        m.order_sequence,
        m.created_at,
        COUNT(mat.material_id) AS total_materials
      FROM module m
      JOIN course c ON m.course_id = c.course_id
      LEFT JOIN material mat ON m.module_id = mat.module_id
      WHERE 1=1
    `;

    const params = [];

    if (course_id) {
      query += ` AND m.course_id = ?`;
      params.push(course_id);
    }

    query += ` GROUP BY m.module_id ORDER BY m.course_id ASC, m.order_sequence ASC`;

    const [modules] = await db.query(query, params);

    return res.status(200).json({
      status: 'success',
      message: 'Modules fetched successfully',
      total: modules.length,
      data: modules
    });
  } catch (error) {
    console.error('Error fetching modules:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch modules',
      error: error.message
    });
  }
};

// GET single module by ID with its materials
const getModuleById = async (req, res) => {
  try {
    const { id } = req.params;

    const [modules] = await db.query(`
      SELECT 
        m.module_id,
        m.course_id,
        c.title AS course_title,
        m.title,
        m.order_sequence,
        m.created_at
      FROM module m
      JOIN course c ON m.course_id = c.course_id
      WHERE m.module_id = ?;
    `, [id]);

    if (modules.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Module with ID ${id} not found`,
        data: null
      });
    }

    const [materials] = await db.query(`
      SELECT 
        material_id,
        module_id,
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
    `, [id]);

    const moduleData = {
      ...modules[0],
      materials
    };

    return res.status(200).json({
      status: 'success',
      message: 'Module detail fetched successfully',
      data: moduleData
    });
  } catch (error) {
    console.error('Error fetching module by ID:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch module detail',
      error: error.message
    });
  }
};

// POST create module
const createModule = async (req, res) => {
  try {
    const { course_id, title, order_sequence } = req.body;

    if (!course_id || !title || order_sequence === undefined) {
      return res.status(400).json({
        status: 'error',
        message: 'course_id, title, and order_sequence are required fields',
        data: null
      });
    }

    // Check if course exists
    const [courses] = await db.query('SELECT course_id FROM course WHERE course_id = ?', [course_id]);
    if (courses.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: `Course with ID ${course_id} does not exist`,
        data: null
      });
    }

    const [result] = await db.query(`
      INSERT INTO module (course_id, title, order_sequence)
      VALUES (?, ?, ?);
    `, [course_id, title.trim(), order_sequence]);

    const [newModule] = await db.query('SELECT * FROM module WHERE module_id = ?', [result.insertId]);

    return res.status(201).json({
      status: 'success',
      message: 'Module created successfully',
      data: newModule[0]
    });
  } catch (error) {
    console.error('Error creating module:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to create module',
      error: error.message
    });
  }
};

// PUT update module
const updateModule = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, order_sequence, course_id } = req.body;

    const [existing] = await db.query('SELECT * FROM module WHERE module_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Module with ID ${id} not found`,
        data: null
      });
    }

    const current = existing[0];

    if (course_id) {
      const [courses] = await db.query('SELECT course_id FROM course WHERE course_id = ?', [course_id]);
      if (courses.length === 0) {
        return res.status(400).json({
          status: 'error',
          message: `Course with ID ${course_id} does not exist`,
          data: null
        });
      }
    }

    await db.query(`
      UPDATE module SET
        course_id = ?,
        title = ?,
        order_sequence = ?
      WHERE module_id = ?;
    `, [
      course_id !== undefined ? course_id : current.course_id,
      title !== undefined ? title.trim() : current.title,
      order_sequence !== undefined ? order_sequence : current.order_sequence,
      id
    ]);

    const [updatedModule] = await db.query('SELECT * FROM module WHERE module_id = ?', [id]);

    return res.status(200).json({
      status: 'success',
      message: 'Module updated successfully',
      data: updatedModule[0]
    });
  } catch (error) {
    console.error('Error updating module:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update module',
      error: error.message
    });
  }
};

// DELETE module
const deleteModule = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query('SELECT module_id FROM module WHERE module_id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Module with ID ${id} not found`,
        data: null
      });
    }

    await db.query('DELETE FROM module WHERE module_id = ?', [id]);

    return res.status(200).json({
      status: 'success',
      message: 'Module deleted successfully',
      data: { module_id: parseInt(id, 10) }
    });
  } catch (error) {
    console.error('Error deleting module:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete module',
      error: error.message
    });
  }
};

// POST add material to a module
const addMaterial = async (req, res) => {
  try {
    const { id: module_id } = req.params;
    const {
      title,
      material_type,
      video_url,
      reading_content,
      duration_minutes,
      total_questions,
      order_sequence
    } = req.body;

    if (!title || !material_type || order_sequence === undefined) {
      return res.status(400).json({
        status: 'error',
        message: 'title, material_type, and order_sequence are required fields',
        data: null
      });
    }

    // Verify module exists
    const [modules] = await db.query('SELECT module_id FROM module WHERE module_id = ?', [module_id]);
    if (modules.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Module with ID ${module_id} not found`,
        data: null
      });
    }

    const [result] = await db.query(`
      INSERT INTO material (
        module_id,
        title,
        material_type,
        video_url,
        reading_content,
        duration_minutes,
        total_questions,
        order_sequence
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);
    `, [
      module_id,
      title.trim(),
      material_type.trim(),
      video_url || null,
      reading_content || null,
      duration_minutes || null,
      total_questions || null,
      order_sequence
    ]);

    const [newMaterial] = await db.query('SELECT * FROM material WHERE material_id = ?', [result.insertId]);

    return res.status(201).json({
      status: 'success',
      message: 'Material added successfully',
      data: newMaterial[0]
    });
  } catch (error) {
    console.error('Error adding material:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to add material',
      error: error.message
    });
  }
};

// PUT update material
const updateMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;
    const {
      title,
      material_type,
      video_url,
      reading_content,
      duration_minutes,
      total_questions,
      order_sequence
    } = req.body;

    const [existing] = await db.query('SELECT * FROM material WHERE material_id = ?', [materialId]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Material with ID ${materialId} not found`,
        data: null
      });
    }

    const current = existing[0];

    await db.query(`
      UPDATE material SET
        title = ?,
        material_type = ?,
        video_url = ?,
        reading_content = ?,
        duration_minutes = ?,
        total_questions = ?,
        order_sequence = ?
      WHERE material_id = ?;
    `, [
      title !== undefined ? title.trim() : current.title,
      material_type !== undefined ? material_type.trim() : current.material_type,
      video_url !== undefined ? video_url : current.video_url,
      reading_content !== undefined ? reading_content : current.reading_content,
      duration_minutes !== undefined ? duration_minutes : current.duration_minutes,
      total_questions !== undefined ? total_questions : current.total_questions,
      order_sequence !== undefined ? order_sequence : current.order_sequence,
      materialId
    ]);

    const [updatedMaterial] = await db.query('SELECT * FROM material WHERE material_id = ?', [materialId]);

    return res.status(200).json({
      status: 'success',
      message: 'Material updated successfully',
      data: updatedMaterial[0]
    });
  } catch (error) {
    console.error('Error updating material:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update material',
      error: error.message
    });
  }
};

// DELETE material
const deleteMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;

    const [existing] = await db.query('SELECT material_id FROM material WHERE material_id = ?', [materialId]);
    if (existing.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: `Material with ID ${materialId} not found`,
        data: null
      });
    }

    await db.query('DELETE FROM material WHERE material_id = ?', [materialId]);

    return res.status(200).json({
      status: 'success',
      message: 'Material deleted successfully',
      data: { material_id: parseInt(materialId, 10) }
    });
  } catch (error) {
    console.error('Error deleting material:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete material',
      error: error.message
    });
  }
};

module.exports = {
  getAllModules,
  getModuleById,
  createModule,
  updateModule,
  deleteModule,
  addMaterial,
  updateMaterial,
  deleteMaterial
};
