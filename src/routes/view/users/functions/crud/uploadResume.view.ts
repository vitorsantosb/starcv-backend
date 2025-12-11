import {Request, Response} from 'express';
import GetApiUrl from '@services/url.service';
import {ObjectId} from 'mongodb';
import AnalysisReportRepository from '@repository/analysis-report.repository';
import path from 'path';
import fs from 'fs';

export const userUploadResume = async (req: Request, res: Response) => {
  // Extrair userId do middleware de autenticação
  const userId = (req as any).userId as ObjectId;
  const method = (req as any).method || 'POST';
  const pathUrl = (req as any).path || '/v1/users/me/resume';

  if (!userId) {
    return (res as any).status(401).send({
      message: 'Autenticação requerida',
      statusCode: 401,
      request: {
        method: method,
        description: 'Authentication required',
        url: `${GetApiUrl()}${pathUrl}`
      }
    });
  }

  // Verificar se o arquivo foi enviado
  const file = (req as any).file;
  if (!file) {
    return (res as any).status(400).send({
      message: 'Arquivo de currículo não fornecido',
      statusCode: 400,
      request: {
        method: method,
        description: 'Validation error',
        url: `${GetApiUrl()}${pathUrl}`
      }
    });
  }

  // Validar campos obrigatórios
  const {file_format, target_area, target_seniority, consent_public_profile} = (req as any).body || {};

  if (!file_format || !target_area || !target_seniority || consent_public_profile === undefined) {
    return (res as any).status(400).send({
      message: 'Campos obrigatórios faltando',
      statusCode: 400,
      details: 'Campos obrigatórios: file_format, target_area, target_seniority, consent_public_profile',
      request: {
        method: method,
        description: 'Validation error',
        url: `${GetApiUrl()}${pathUrl}`
      }
    });
  }

  // Validar formato do arquivo
  const allowedFormats = ['pdf', 'docx'];
  const fileExtension = path.extname(file.originalname).toLowerCase().slice(1);
  const fileFormatLower = file_format.toLowerCase();

  if (!allowedFormats.includes(fileFormatLower) || fileExtension !== fileFormatLower) {
    return (res as any).status(400).send({
      message: 'Formato de arquivo inválido',
      statusCode: 400,
      details: `Apenas .pdf ou .docx são aceitos. Recebido: .${fileExtension}`,
      request: {
        method: method,
        description: 'Validation error',
        url: `${GetApiUrl()}${pathUrl}`
      }
    });
  }

  // Validar consent_public_profile
  const consent = consent_public_profile === 'true' || consent_public_profile === true;

  try {
    // Criar job_id (ObjectId para análise)
    const jobId = new ObjectId();

    // Criar diretório de uploads se não existir
    const uploadsDir = path.join(process.cwd(), 'uploads', 'resumes');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, {recursive: true});
    }

    // Salvar arquivo localmente (pode ser substituído por S3/GCS depois)
    const fileName = `${userId.toString()}-${jobId.toString()}-${Date.now()}.${fileExtension}`;
    const filePath = path.join(uploadsDir, fileName);
    
    // Mover arquivo do temp para o destino final
    fs.renameSync(file.path, filePath);

    // Criar path relativo ou S3 (por enquanto local)
    const fileLocation = `uploads/resumes/${fileName}`;

    // Criar documento inicial na coleção analysis_reports
    await AnalysisReportRepository.CreateAnalysisReport({
      _id: jobId,
      user_id: userId,
      upload_timestamp: new Date(),
      file_location: fileLocation,
      status: 'PENDING',
      created_at: new Date()
    });

    // Atualizar usuário com target_area, target_seniority e consent_public_profile
    const {collections} = await (await import('@database/database')).GetDatabase();
    await collections.users.updateOne(
      {_id: userId},
      {
        $set: {
          target_area: target_area,
          target_seniority: target_seniority,
          consent_public_profile: consent,
          updated_at: new Date()
        }
      }
    );

    // TODO: Enviar job_id para fila de processamento LLM
    // Por enquanto, apenas retornamos o job_id
    // Exemplo: await QueueService.enqueue('cv-analysis', { job_id: jobId.toString() });

    return (res as any).status(202).send({
      message: 'Currículo recebido. Análise enviada para o Worker LLM.',
      statusCode: 202,
      job_id: jobId.toString(),
      status: 'PENDING',
      request: {
        method: method,
        description: 'Resume upload received',
        url: `${GetApiUrl()}${pathUrl}`
      }
    });
  } catch (error) {
    // Limpar arquivo em caso de erro
    if ((req as any).file && fs.existsSync((req as any).file.path)) {
      fs.unlinkSync((req as any).file.path);
    }

    return (res as any).status(500).send({
      message: 'Erro ao processar upload do currículo',
      statusCode: 500,
      error: error instanceof Error ? error.message : String(error),
      request: {
        method: method,
        description: 'Error processing resume upload',
        url: `${GetApiUrl()}${pathUrl}`
      }
    });
  }
};
