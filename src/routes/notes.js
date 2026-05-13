const { Router } = require('express');
const { body } = require('express-validator');
const authenticateToken = require('../middleware/auth');
const NotesController = require('../controllers/notesController');

const router = Router();

router.use(authenticateToken);

router.get('/', NotesController.getAll);

router.get('/:id', NotesController.getById);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('content').optional().trim(),
  ],
  NotesController.create,
);

router.put(
  '/:id',
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('content').optional().trim(),
  ],
  NotesController.update,
);

router.delete('/:id', NotesController.delete);

module.exports = router;
