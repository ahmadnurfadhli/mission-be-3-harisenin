const express = require('express');
const router = express.Router();
const {
  getAllTutors,
  getTutorById,
  createTutor,
  updateTutor,
  deleteTutor
} = require('../controllers/tutorController');

router.get('/', getAllTutors);
router.get('/:id', getTutorById);
router.post('/', createTutor);
router.put('/:id', updateTutor);
router.delete('/:id', deleteTutor);

module.exports = router;
