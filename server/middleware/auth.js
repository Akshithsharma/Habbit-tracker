import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const cookieBase = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
  };
};

export function signAccessToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
}

export function signRefreshToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
}

export function setAuthCookies(res, userId) {
  const base = cookieBase();
  res.cookie('accessToken', signAccessToken(userId), {
    ...base,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('refreshToken', signRefreshToken(userId), {
    ...base,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth/refresh',
  });
}

export function clearAuthCookies(res) {
  const base = cookieBase();
  res.clearCookie('accessToken', base);
  res.clearCookie('refreshToken', { ...base, path: '/api/auth/refresh' });
}

export function setAccessCookie(res, userId) {
  res.cookie('accessToken', signAccessToken(userId), {
    ...cookieBase(),
    maxAge: 15 * 60 * 1000,
  });
}

export async function protect(req, res, next) {
  try {
    const token = req.cookies.accessToken;
    if (!token) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.sub).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
}
