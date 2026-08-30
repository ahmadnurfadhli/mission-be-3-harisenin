const express = require('express');
const router = express.Router();
const {
  getAllModules,
  getModuleById,
  createModule,
  updateModule,
  deleteModule,
  addMaterial,
  updateMaterial,
  deleteMaterial
} = require('../controllers/moduleController');

// Module routes
router.get('/', getAllModules);
router.get('/:id', getModuleById);
router.post('/', createModule);
router.put('/:id', updateModule);
router.delete('/:id', deleteModule);

// Nested & direct Material routes
router.post('/:id/materials', addMaterial);
router.put('/materials/:materialId', updateMaterial);
router.delete('/materials/:materialId', deleteMaterial);

module.exports = router;
