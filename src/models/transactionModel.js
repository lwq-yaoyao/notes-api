const pool = require('../config/db');

const TransactionModel = {
  async findByUserId(userId, { year, month, categoryId, page = 1, limit = 50 }) {
    page = parseInt(page) || 1;
    limit = parseInt(limit) || 50;
    let sql = 'SELECT t.*, c.name as category_name, c.icon as category_icon FROM transactions t JOIN categories c ON t.category_id = c.id WHERE t.user_id = $1';
    const params = [userId];
    let idx = 2;
    if (year && month) { sql += ` AND EXTRACT(YEAR FROM t.date) = $${idx} AND EXTRACT(MONTH FROM t.date) = $${idx + 1}`; params.push(year, month); idx += 2; }
    if (categoryId) { sql += ` AND t.category_id = $${idx}`; params.push(categoryId); idx++; }
    const offset = (page - 1) * limit;
    sql += ` ORDER BY t.date DESC, t.created_at DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`;
    const result = await pool.query(sql, params);
    return result.rows;
  },

  async findById(id, userId) {
    const result = await pool.query(
      'SELECT t.*, c.name as category_name, c.icon as category_icon FROM transactions t JOIN categories c ON t.category_id = c.id WHERE t.id = $1 AND t.user_id = $2',
      [id, userId],
    );
    return result.rows[0] || null;
  },

  async create({ userId, categoryId, amount, note, date, type }) {
    const result = await pool.query(
      'INSERT INTO transactions (user_id, category_id, amount, note, date, type) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
      [userId, categoryId, amount, note || null, date, type],
    );
    return this.findById(result.rows[0].id, userId);
  },

  async update(id, userId, fields) {
    const allowed = ['category_id', 'amount', 'note', 'date', 'type'];
    const set = []; const vals = [];
    for (const f of allowed) {
      if (fields[f] !== undefined) {
        set.push(`${f} = $${vals.length + 1}`);
        vals.push(fields[f]);
      }
    }
    if (!set.length) return this.findById(id, userId);
    set.push(`updated_at = NOW()`);
    vals.push(id, userId);
    const result = await pool.query(
      `UPDATE transactions SET ${set.join(', ')} WHERE id = $${vals.length - 1} AND user_id = $${vals.length}`,
      vals,
    );
    return this.findById(id, userId);
  },

  async delete(id, userId) {
    const result = await pool.query('DELETE FROM transactions WHERE id = $1 AND user_id = $2', [id, userId]);
    return result.rowCount > 0;
  },

  async stats(userId, { year, month }) {
    let sql = "SELECT type, SUM(amount) as total FROM transactions WHERE user_id = $1";
    const params = [userId];
    if (year && month) { sql += ' AND EXTRACT(YEAR FROM date) = $2 AND EXTRACT(MONTH FROM date) = $3'; params.push(year, month); }
    sql += ' GROUP BY type';
    const result = await pool.query(sql, params);
    const summary = { income: 0, expense: 0 };
    for (const r of result.rows) summary[r.type] = parseFloat(r.total);
    return summary;
  },

  async statsByCategory(userId, { year, month, type }) {
    let sql = 'SELECT c.id, c.name, c.icon, SUM(t.amount) as total FROM transactions t JOIN categories c ON t.category_id = c.id WHERE t.user_id = $1 AND t.type = $2';
    const params = [userId, type];
    if (year && month) { sql += ' AND EXTRACT(YEAR FROM t.date) = $3 AND EXTRACT(MONTH FROM t.date) = $4'; params.push(year, month); }
    sql += ' GROUP BY c.id ORDER BY total DESC';
    const result = await pool.query(sql, params);
    return result.rows.map(r => ({ ...r, total: parseFloat(r.total) }));
  },
};

module.exports = TransactionModel;
