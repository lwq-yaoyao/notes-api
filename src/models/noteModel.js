const pool = require('../config/db');

const NoteModel = {
  async findByUserId(userId) {
    const result = await pool.query(
      'SELECT id, title, content, created_at, updated_at FROM notes WHERE user_id = $1 ORDER BY updated_at DESC',
      [userId],
    );
    return result.rows;
  },

  async findByIdAndUser(id, userId) {
    const result = await pool.query(
      'SELECT id, title, content, created_at, updated_at FROM notes WHERE id = $1 AND user_id = $2',
      [id, userId],
    );
    return result.rows[0] || null;
  },

  async create({ userId, title, content }) {
    const result = await pool.query(
      'INSERT INTO notes (user_id, title, content) VALUES ($1, $2, $3) RETURNING id',
      [userId, title, content || null],
    );
    return this.findByIdAndUser(result.rows[0].id, userId);
  },

  async update(id, userId, fields) {
    const allowedFields = ['title', 'content'];
    const setClauses = [];
    const values = [];

    for (const field of allowedFields) {
      if (fields[field] !== undefined) {
        setClauses.push(`${field} = $${values.length + 1}`);
        values.push(fields[field]);
      }
    }

    if (setClauses.length === 0) return this.findByIdAndUser(id, userId);

    setClauses.push(`updated_at = NOW()`);
    values.push(id, userId);
    const result = await pool.query(
      `UPDATE notes SET ${setClauses.join(', ')} WHERE id = $${values.length - 1} AND user_id = $${values.length}`,
      values,
    );

    return this.findByIdAndUser(id, userId);
  },

  async delete(id, userId) {
    const result = await pool.query('DELETE FROM notes WHERE id = $1 AND user_id = $2', [id, userId]);
    return result.rowCount > 0;
  },
};

module.exports = NoteModel;
