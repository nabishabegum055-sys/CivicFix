import { Request, Response } from 'express';
import { dataStore } from '../services/dataStore.js';
import { generateToken, AuthRequest } from '../middleware/auth.js';
import bcrypt from 'bcryptjs';

export async function register(req: Request, res: Response) {
  try {
    const { name, email, password, role = 'citizen', phone, department } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await dataStore.findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email address already exists.' });
    }

    // Assign default avatar
    const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`;

    const newUser = await dataStore.createUser({
      name,
      email,
      password,
      role: ['citizen', 'officer', 'admin'].includes(role) ? role : 'citizen',
      phone: phone || '',
      department: department || '',
      avatar,
      points: 20,
      badges: ['First Report', 'Citizen Voice'],
    });

    const token = generateToken({
      _id: String(newUser._id),
      email: newUser.email,
      role: newUser.role,
      name: newUser.name,
      department: newUser.department,
    });

    return res.status(201).json({
      message: 'Account registered successfully.',
      token,
      user: newUser,
    });
  } catch (error: any) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Server error while creating account.', error: error.message });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email and password.' });
    }

    const user = await dataStore.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Check password
    let isMatch = false;
    if (user.passwordHash) {
      isMatch = await bcrypt.compare(password, user.passwordHash);
    } else if (user.comparePassword) {
      isMatch = await user.comparePassword(password);
    } else if (user.password) {
      isMatch = (password === user.password) || (await bcrypt.compare(password, user.password));
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken({
      _id: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
      department: user.department,
    });

    const { password: pw, passwordHash, ...userClean } = user;

    return res.json({
      message: 'Login successful.',
      token,
      user: userClean,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Server error during login.', error: error.message });
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated.' });
    }

    const user = await dataStore.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.json({ user });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error retrieving user profile.', error: error.message });
  }
}

export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated.' });
    }

    const { name, phone, department, avatar } = req.body;
    const user = await dataStore.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (department !== undefined) user.department = department;
    if (avatar) user.avatar = avatar;

    return res.json({ message: 'Profile updated successfully.', user });
  } catch (error: any) {
    return res.status(500).json({ message: 'Error updating profile.', error: error.message });
  }
}
