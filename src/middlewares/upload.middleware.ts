import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Criar diretório de uploads temporários se não existir
const uploadsTempDir = path.join(process.cwd(), 'uploads', 'temp');
if (!fs.existsSync(uploadsTempDir)) {
  fs.mkdirSync(uploadsTempDir, {recursive: true});
}

// Configuração do multer para armazenamento temporário
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsTempDir);
  },
  filename: (req, file, cb) => {
    // Nome temporário único
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Filtro de arquivos - aceita apenas PDF e DOCX
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document' // .docx
  ];
  
  const allowedExtensions = ['.pdf', '.docx'];
  const fileExtension = path.extname(file.originalname).toLowerCase();

  if (allowedMimes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
    cb(null, true);
  } else {
    cb(new Error('Apenas arquivos PDF ou DOCX são permitidos'));
  }
};

// Configuração do multer
export const uploadResumeMiddleware = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limite
  }
}).single('resume_file');

