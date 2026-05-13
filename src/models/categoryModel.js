const pool = require('../config/db');

const CategoryModel = {
  async findByUserId(userId) {
    const result = await pool.query('SELECT * FROM categories WHERE user_id = $1 ORDER BY type, name', [userId]);
    return result.rows;
  },

  async findById(id, userId) {
    const result = await pool.query('SELECT * FROM categories WHERE id = $1 AND user_id = $2', [id, userId]);
    return result.rows[0] || null;
  },

  async create({ userId, name, type, icon }) {
    const result = await pool.query(
      'INSERT INTO categories (user_id, name, type, icon) VALUES ($1, $2, $3, $4) RETURNING id',
      [userId, name, type, icon || (type === 'income' ? '💰' : '💳')],
    );
    return this.findById(result.rows[0].id, userId);
  },

  async delete(id, userId) {
    const result = await pool.query('DELETE FROM categories WHERE id = $1 AND user_id = $2', [id, userId]);
    return result.rowCount > 0;
  },

  async initDefaults(userId) {
    const defaults = [
      { name: '餐饮', type: 'expense', icon: '🍜' },
      { name: '交通', type: 'expense', icon: '🚌' },
      { name: '购物', type: 'expense', icon: '🛒' },
      { name: '娱乐', type: 'expense', icon: '🎮' },
      { name: '住房', type: 'expense', icon: '🏠' },
      { name: '工资', type: 'income', icon: '💼' },
      { name: '兼职', type: 'income', icon: '💵' },
      { name: '红包', type: 'income', icon: '🧧' },
    ];
    for (const c of defaults) {
      await pool.query(
        'INSERT INTO categories (user_id, name, type, icon) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
        [userId, c.name, c.type, c.icon],
      );
    }
  },
};

module.exports = CategoryModel;
