import User from '../models/User.js';
import bcrypt from 'bcryptjs';

export const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const userId = req.user._id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User account not found' });
    }

    if (name) user.name = name;
    if (email) {
      const emailUser = await User.findOne({ email });
      if (emailUser && emailUser._id.toString() !== userId.toString()) {
        return res.status(409).json({ status: 'error', message: 'Email address already in use' });
      }
      user.email = email;
    }

    await user.save();

    res.status(200).json({
      status: 'success',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ status: 'error', message: 'Current password and new password are required' });
    }

    // Retrieve user including password field
    const user = await User.findById(userId).select('+password');
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User account not found' });
    }

    // Check old password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ status: 'error', message: 'Incorrect current password' });
    }

    // Save new password (pre-save hook will automatically hash it)
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Password updated successfully'
    });
  } catch (error) {
    next(error);
  }
};
