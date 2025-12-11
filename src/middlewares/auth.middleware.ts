import { Request, Response, NextFunction } from 'express';
import JwtUtils from '@security/jwt-utils';
import GetApiUrl from '@services/url.service';
import { ObjectId } from 'mongodb';

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).send({
        message: 'Authorization header is missing',
        statusCode: 401,
        request: {
          method: req.method,
          description: 'Authentication required',
          url: `${GetApiUrl()}${req.path}`
        }
      });
    }

    // Verifica se o header está no formato "Bearer <token>"
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).send({
        message: 'Invalid authorization header format. Expected: Bearer <token>',
        statusCode: 401,
        request: {
          method: req.method,
          description: 'Authentication required',
          url: `${GetApiUrl()}${req.path}`
        }
      });
    }

    const token = parts[1];

    // Decodifica o JWT e extrai os dados do usuário
    try {
      const payload = JwtUtils.DecodedUserJwtPayload(token);

      // Adiciona os dados do usuário ao request para uso nas rotas
      // Converte _id para ObjectId (JWT serializa ObjectIds como strings)
      (req as any).user = payload;
      
      // Sempre converte para ObjectId, pois JWT sempre serializa como string
      const userId = typeof payload._id === 'string' 
        ? new ObjectId(payload._id) 
        : (payload._id instanceof ObjectId ? payload._id : new ObjectId(String(payload._id)));
      
      (req as any).userId = userId;

      next();
    } catch (error) {
      return res.status(403).send({
        message: 'Invalid or expired token',
        statusCode: 403,
        request: {
          method: req.method,
          description: 'Token is expired or invalid!',
          url: `${GetApiUrl()}${req.path}`
        }
      });
    }
  } catch (error) {
    return res.status(500).send({
      message: 'Internal server error during authentication',
      statusCode: 500,
      request: {
        method: req.method,
        description: 'Error processing authentication',
        url: `${GetApiUrl()}${req.path}`
      }
    });
  }
}

