import * as jwt from 'jsonwebtoken';
import * as dotenv from 'dotenv';
dotenv.config();

const SECRET_KEY = process.env.JWT_SECRET || '84448444';

export class JwtUtils {
  static generateToken(payload: { id: string; email: string; name: string }): string {
    return jwt.sign(
      {
        id: payload.id,
        email: payload.email,
        name: payload.name,
      },
      SECRET_KEY,
      { expiresIn: '20s' },
    );
  }

  static verifyToken(token: string): any {
    try {
      return jwt.verify(token, SECRET_KEY);
    } catch (error) {
      console.error('JWT verification failed:', error);
      return null;
    }
  }
}
