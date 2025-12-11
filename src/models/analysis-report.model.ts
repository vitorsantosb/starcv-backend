import {Document, ObjectId} from 'mongodb';

export interface IAnalysisReport {
  _id?: ObjectId;
  user_id: ObjectId;
  upload_timestamp: Date;
  llm_output_json?: any; // JSON completo gerado pelo LLM
  file_location: string; // Path no S3/GCS ou local
  status?: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  created_at?: Date;
  updated_at?: Date;
}

