
import { Request } from 'express';
import { JwtPayload } from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request {
      lang: string;
      login_user_id?: string;
      login_user_role?: string;
      login_user?: string | JwtPayload;
    }
  }
}
