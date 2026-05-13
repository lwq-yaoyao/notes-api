const TransactionModel = require('../models/transactionModel');

const TransactionsController = {
  async getAll(req, res, next) {
    try {
      const { year, month, category_id, page, limit } = req.query;
      const transactions = await TransactionModel.findByUserId(req.userId, { year, month, categoryId: category_id, page, limit });
      res.json({ success: true, data: { transactions } });
    } catch (err) { next(err); }
  },
  async getById(req, res, next) {
    try {
      const t = await TransactionModel.findById(req.params.id, req.userId);
      if (!t) return res.status(404).json({ success: false, message: 'Transaction not found' });
      res.json({ success: true, data: { transaction: t } });
    } catch (err) { next(err); }
  },
  async create(req, res, next) {
    try {
      const { category_id, amount, note, date, type } = req.body;
      if (!category_id || !amount || !date || !type) return res.status(400).json({ success: false, message: 'category_id, amount, date, type are required' });
      const t = await TransactionModel.create({ userId: req.userId, categoryId: category_id, amount, note, date, type });
      res.status(201).json({ success: true, data: { transaction: t } });
    } catch (err) { next(err); }
  },
  async update(req, res, next) {
    try {
      const t = await TransactionModel.update(req.params.id, req.userId, req.body);
      if (!t) return res.status(404).json({ success: false, message: 'Transaction not found' });
      res.json({ success: true, data: { transaction: t } });
    } catch (err) { next(err); }
  },
  async delete(req, res, next) {
    try {
      const deleted = await TransactionModel.delete(req.params.id, req.userId);
      if (!deleted) return res.status(404).json({ success: false, message: 'Transaction not found' });
      res.json({ success: true, data: { message: 'Deleted' } });
    } catch (err) { next(err); }
  },
  async stats(req, res, next) {
    try {
      const { year, month } = req.query;
      const summary = await TransactionModel.stats(req.userId, { year, month });
      const expenseByCat = await TransactionModel.statsByCategory(req.userId, { year, month, type: 'expense' });
      const incomeByCat = await TransactionModel.statsByCategory(req.userId, { year, month, type: 'income' });
      res.json({ success: true, data: { summary, expenseByCat, incomeByCat } });
    } catch (err) { next(err); }
  },
};

module.exports = TransactionsController;
