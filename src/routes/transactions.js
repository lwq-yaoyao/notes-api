const { Router } = require('express');
const authenticateToken = require('../middleware/auth');
const TransactionsController = require('../controllers/transactionsController');

const router = Router();
router.use(authenticateToken);
router.get('/stats', TransactionsController.stats);
router.get('/', TransactionsController.getAll);
router.get('/:id', TransactionsController.getById);
router.post('/', TransactionsController.create);
router.put('/:id', TransactionsController.update);
router.delete('/:id', TransactionsController.delete);

module.exports = router;
