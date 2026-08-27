import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { dataStore } from '../services/dataStore.js';

const JWT_SECRET = process.env.JWT_SECRET || 'civicfix-super-secret-jwt-key-2026';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'citizen' | 'admin' | 'officer';
    name: string;
    department?: string;
  };
}

export function generateToken(user: { _id: string; email: string; role: string; name: string; department?: string }) {
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(
    {
      id: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
      department: user.department || '',
    },
    JWT_SECRET,
    { expiresIn: expiresIn as any }
  );
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication token is required.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as any;

    // Verify user exists in data store
    const user = await dataStore.findUserById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User session no longer valid. Please log in again.' });
    }

    req.user = {
      id: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
      department: user.department,
    };

    next();
  } catch (error: any) {
    return res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
}

export function authorizeRoles(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized. Authentication required.' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: Action requires one of the following roles: [${roles.join(', ')}]. Your role is '${req.user.role}'.`,
      });
    }

    next();
  };
}
