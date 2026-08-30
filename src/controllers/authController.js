const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const { sendVerificationEmail } = require('../services/emailService');

const JWT_SECRET = process.env.JWT_SECRET || 'educourse_jwt_secret_key_2026_super_secure';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * POST /register
 * Register a new user with hashed password & verification token
 */
const register = async (req, res) => {
  try {
    const { fullname, username, email, password, gender, phone_number } = req.body;

    // Validate required fields
    if (!fullname || !username || !email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'fullname, username, email, and password are required fields',
        data: null
      });
    }

    const trimmedFullname = fullname.trim();
    const trimmedUsername = username.trim().toLowerCase();
    const trimmedEmail = email.trim().toLowerCase();

    // Check if email or username already exists
    const [existingUsers] = await db.query(
      'SELECT username, email FROM user WHERE email = ? OR username = ?',
      [trimmedEmail, trimmedUsername]
    );

    if (existingUsers.length > 0) {
      const existing = existingUsers[0];
      if (existing.email.toLowerCase() === trimmedEmail) {
        return res.status(400).json({
          status: 'error',
          message: `Email '${trimmedEmail}' is already registered`,
          data: null
        });
      }
      if (existing.username && existing.username.toLowerCase() === trimmedUsername) {
        return res.status(400).json({
          status: 'error',
          message: `Username '${trimmedUsername}' is already taken`,
          data: null
        });
      }
    }

    // Generate unique verification token using uuid
    const verificationToken = uuidv4();

    // Hash password with bcrypt (salt rounds = 10)
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Insert new user into database
    const [result] = await db.query(`
      INSERT INTO user (
        fullname,
        username,
        email,
        password,
        is_verified,
        verification_token,
        gender,
        phone_number
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);
    `, [
      trimmedFullname,
      trimmedUsername,
      trimmedEmail,
      hashedPassword,
      0, // is_verified: false
      verificationToken,
      gender ? gender.trim() : null,
      phone_number ? phone_number.trim() : null
    ]);

    const newUserId = result.insertId;

    // Send verification email via nodemailer
    sendVerificationEmail(trimmedEmail, verificationToken, trimmedFullname)
      .catch((mailErr) => console.error('Background Email Dispatch Error:', mailErr));

    return res.status(201).json({
      status: 'success',
      message: 'User registered successfully. Please verify your email using the sent verification token.',
      data: {
        id: newUserId,
        user_id: newUserId,
        fullname: trimmedFullname,
        username: trimmedUsername,
        email: trimmedEmail,
        is_verified: false,
        verification_token: verificationToken
      }
    });
  } catch (error) {
    console.error('Error during user registration:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to register user',
      error: error.message
    });
  }
};

/**
 * POST /login
 * Authenticate user, compare bcrypt hash, and generate JWT token
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'email and password are required',
        data: null
      });
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Find user by email (or username)
    const [users] = await db.query(
      'SELECT * FROM user WHERE email = ? OR username = ?',
      [trimmedEmail, trimmedEmail]
    );

    if (users.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password',
        data: null
      });
    }

    const user = users[0];
    const userId = user.user_id !== undefined ? user.user_id : user.id;

    // Compare provided password with stored bcrypt hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password',
        data: null
      });
    }

    // Generate JWT token
    const tokenPayload = {
      id: userId,
      user_id: userId,
      fullname: user.fullname,
      username: user.username,
      email: user.email,
      is_verified: Boolean(user.is_verified)
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: {
        token,
        user: {
          id: userId,
          user_id: userId,
          fullname: user.fullname,
          username: user.username,
          email: user.email,
          is_verified: Boolean(user.is_verified)
        }
      }
    });
  } catch (error) {
    console.error('Error during user login:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to login',
      error: error.message
    });
  }
};

/**
 * GET /verify-email
 * Accepts token via query parameter and updates is_verified to true
 */
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== 'string' || token.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid Verification Token',
        data: null
      });
    }

    const cleanToken = token.trim();

    // Look up user by verification_token
    const [users] = await db.query(
      'SELECT * FROM user WHERE verification_token = ?',
      [cleanToken]
    );

    if (users.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid Verification Token',
        data: null
      });
    }

    const user = users[0];
    const userId = user.user_id !== undefined ? user.user_id : user.id;

    // Update user: set is_verified = 1, verification_token = NULL
    await db.query(
      'UPDATE user SET is_verified = 1, verification_token = NULL WHERE verification_token = ?',
      [cleanToken]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Email Verified Successfully',
      data: {
        id: userId,
        user_id: userId,
        fullname: user.fullname,
        username: user.username,
        email: user.email,
        is_verified: true
      }
    });
  } catch (error) {
    console.error('Error during email verification:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to verify email',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  verifyEmail
};
