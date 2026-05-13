const CategoryModel = require('../models/categoryModel');

const CategoriesController = {
  async getAll(req, res, next) {
    try {
      const categories = await CategoryModel.findByUserId(req.userId);
      res.json({ success: true, data: { categories } });
    } catch (err) { next(err); }
  },
  async create(req, res, next) {
    try {
      const { name, type, icon } = req.body;
      if (!name || !type) return res.status(400).json({ success: false, message: 'Name and type are required' });
      const category = await CategoryModel.create({ userId: req.userId, name, type, icon });
      res.status(201).json({ success: true, data: { category } });
    } catch (err) { next(err); }
  },
  async delete(req, res, next) {
    try {
      const deleted = await CategoryModel.delete(req.params.id, req.userId);
      if (!deleted) return res.status(404).json({ success: false, message: 'Category not found' });
      res.json({ success: true, data: { message: 'Deleted' } });
    } catch (err) { next(err); }
  },
};

module.exports = CategoriesController;
