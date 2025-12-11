import express from 'express';
import {Request, Response, NextFunction} from 'express';
import multer from 'multer';
import {userController} from '@routes/view/users/user';
import {authMiddleware} from '@middlewares/auth.middleware';
import {uploadResumeMiddleware} from '@middlewares/upload.middleware';
import GetApiUrl from '@services/url.service';

const router = express.Router();

// Middleware para tratar erros do multer
const handleUploadError = (err: any, req: Request, res: Response, next: NextFunction) => {
  if (err) {
    const method = (req as any).method || 'POST';
    const pathUrl = (req as any).path || '/v1/users/me/resume';
    
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return (res as any).status(400).send({
          message: 'Arquivo muito grande',
          statusCode: 400,
          details: 'O tamanho máximo permitido é 10MB',
          request: {
            method: method,
            description: 'Validation error',
            url: `${GetApiUrl()}${pathUrl}`
          }
        });
      }
    }
    
    // Erro de formato de arquivo
    if (err.message && err.message.includes('PDF ou DOCX')) {
      return (res as any).status(400).send({
        message: 'Formato de arquivo inválido',
        statusCode: 400,
        details: err.message,
        request: {
          method: method,
          description: 'Validation error',
          url: `${GetApiUrl()}${pathUrl}`
        }
      });
    }

    return (res as any).status(400).send({
      message: 'Erro ao processar upload',
      statusCode: 400,
      details: err.message || 'Erro desconhecido',
      request: {
        method: method,
        description: 'Upload error',
        url: `${GetApiUrl()}${pathUrl}`
      }
    });
  }
  next();
};

router.post('/login', userController.login);
router.post('/register', userController.register);
// Rota protegida: requer autenticação JWT no header Authorization
router.get('/me', authMiddleware, userController.me);
// Rota protegida: upload de currículo (requer autenticação e multipart/form-data)
router.post('/me/resume', authMiddleware, uploadResumeMiddleware, handleUploadError, userController.uploadResume);

export default router;
