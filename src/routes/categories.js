const { Router } = require('express');
const authenticateToken = require('../middleware/auth');
const CategoriesController = require('../controllers/categoriesController');

const router = Router();
router.use(authenticateToken);
router.get('/', CategoriesController.getAll);
router.post('/', CategoriesController.create);
router.delete('/:id', CategoriesController.delete);

module.exports = router;
