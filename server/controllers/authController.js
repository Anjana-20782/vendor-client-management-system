import User from '../models/User.js';
import RefreshToken from '../models/RefreshToken.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';
import logger from '../utils/logger.js';

// Cookie options for secure HttpOnly cookie transfer
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production', // true in production
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ status: 'error', message: 'Email and password are required' });
    }

    // Find user and explicitly select password field
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ status: 'error', message: 'Invalid email or password' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({ status: 'error', message: 'Your account is deactivated. Contact system admin.' });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token to database
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await RefreshToken.create({
      userId: user._id,
      token: refreshToken,
      expiresAt
    });

    // Update lastLogin timestamp
    user.lastLogin = new Date();
    await user.save();

    // Set refresh token in secure HTTP-only cookie
    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);

    // Return access token and user info
    res.status(200).json({
      status: 'success',
      token: accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar: user.role === 'superadmin' 
          ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'
          : user.role === 'admin'
            ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
            : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      }
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const refreshTokenVal = req.cookies.refreshToken;
    if (!refreshTokenVal) {
      return res.status(401).json({ status: 'error', message: 'Access Denied: Refresh token missing' });
    }

    // Verify token exists in database (prevents token re-use)
    const tokenDoc = await RefreshToken.findOne({ token: refreshTokenVal });
    if (!tokenDoc) {
      return res.status(401).json({ status: 'error', message: 'Access Denied: Invalid or expired session' });
    }

    // Fetch user
    const user = await User.findById(tokenDoc.userId);
    if (!user || user.status !== 'active') {
      await RefreshToken.deleteOne({ _id: tokenDoc._id });
      res.clearCookie('refreshToken');
      return res.status(401).json({ status: 'error', message: 'Access Denied: Account unavailable' });
    }

    // Rotate tokens (generate new access + new refresh token)
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    // Update database token (rotation)
    tokenDoc.token = newRefreshToken;
    tokenDoc.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await tokenDoc.save();

    // Set new refresh token in cookie
    res.cookie('refreshToken', newRefreshToken, COOKIE_OPTIONS);

    res.status(200).json({
      status: 'success',
      token: newAccessToken
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const refreshTokenVal = req.cookies.refreshToken;
    if (refreshTokenVal) {
      // Remove token from database
      await RefreshToken.deleteOne({ token: refreshTokenVal });
    }

    // Clear client cookie
    res.clearCookie('refreshToken');
    res.status(200).json({
      status: 'success',
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = req.user;
    res.status(200).json({
      status: 'success',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar: user.role === 'superadmin' 
          ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'
          : user.role === 'admin'
            ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
            : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      }
    });
  } catch (error) {
    next(error);
  }
};
