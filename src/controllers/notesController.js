const { validationResult } = require('express-validator');
const NoteModel = require('../models/noteModel');

const NotesController = {
  async getAll(req, res, next) {
    try {
      const notes = await NoteModel.findByUserId(req.userId);
      res.json({ success: true, data: { notes } });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const note = await NoteModel.findByIdAndUser(req.params.id, req.userId);
      if (!note) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }
      res.json({ success: true, data: { note } });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
      }

      const { title, content } = req.body;
      const note = await NoteModel.create({ userId: req.userId, title, content });
      res.status(201).json({ success: true, data: { note } });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
      }

      const note = await NoteModel.update(req.params.id, req.userId, req.body);
      if (!note) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }
      res.json({ success: true, data: { note } });
    } catch (err) {
      next(err);
    }
  },

  async delete(req, res, next) {
    try {
      const deleted = await NoteModel.delete(req.params.id, req.userId);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }
      res.json({ success: true, data: { message: 'Note deleted' } });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = NotesController;
