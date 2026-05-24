import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { clearAuthCookies, setAccessCookie, setAuthCookies } from '../middleware/auth.js';

export async function register(req, res, next) {
  try {
    const { name, email, password, timezone } = req.body;
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    const user = await User.create({ name, email, password, timezone: timezone || 'UTC' });
    setAuthCookies(res, user._id);
    res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        theme: user.theme,
        timezone: user.timezone,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    setAuthCookies(res, user._id);
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        theme: user.theme,
        timezone: user.timezone,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(_req, res) {
  clearAuthCookies(res);
  res.json({ message: 'Logged out' });
}

export async function me(req, res) {
  res.json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      theme: req.user.theme,
      timezone: req.user.timezone,
    },
  });
}

export async function refresh(req, res) {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      return res.status(401).json({ message: 'No refresh token' });
    }
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    setAccessCookie(res, user._id);
    res.json({ message: 'Token refreshed' });
  } catch {
    return res.status(401).json({ message: 'Invalid refresh token' });
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, theme, timezone } = req.body;
    if (name) req.user.name = name;
    if (theme) req.user.theme = theme;
    if (timezone) req.user.timezone = timezone;
    await req.user.save();
    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        theme: req.user.theme,
        timezone: req.user.timezone,
      },
    });
  } catch (err) {
    next(err);
  }
}
