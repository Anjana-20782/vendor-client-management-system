import jwt from 'jsonwebtoken';

export const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, name: user.name },
    process.env.JWT_ACCESS_SECRET || 'your_super_secret_access_key_change_me_in_production',
    { expiresIn: '15m' } // Access token valid for 15 minutes
  );
};

export const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET || 'your_super_secret_refresh_key_change_me_in_production',
    { expiresIn: '7d' } // Refresh token valid for 7 days
  );
};
