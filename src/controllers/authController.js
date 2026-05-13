const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const UserModel = require('../models/userModel');
const CategoryModel = require('../models/categoryModel');

function generateToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

const AuthController = {
  async register(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
      }

      const { username, email, password } = req.body;

      const existingEmail = await UserModel.findByEmail(email);
      if (existingEmail) {
        return res.status(409).json({ success: false, message: 'Email already registered' });
      }

      const existingUsername = await UserModel.findByUsername(username);
      if (existingUsername) {
        return res.status(409).json({ success: false, message: 'Username already taken' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await UserModel.create({ username, email, passwordHash });
      await CategoryModel.initDefaults(user.id);
      const token = generateToken(user.id);

      res.status(201).json({
        success: true,
        data: { token, user: { id: user.id, username: user.username, email: user.email } },
      });
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log('Login validation errors:', JSON.stringify(errors.array()));
        console.log('Request body:', JSON.stringify(req.body));
        return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
      }

      const { email, password } = req.body;

      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
      }

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
      }

      await CategoryModel.initDefaults(user.id);
      const token = generateToken(user.id);

      res.json({
        success: true,
        data: { token, user: { id: user.id, username: user.username, email: user.email } },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = AuthController;
