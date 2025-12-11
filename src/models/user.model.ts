import {Document, ObjectId} from 'mongodb';

export interface IUser {
  _id?: ObjectId;
  _username: string;
  _email: string;
  _password_hash: string;
  _avatar?: string;
  _created_at: Date;
  _updated_at?: Date;
  _deleted_at?: Date;
  _isDeleted?: boolean;
  // Campos para gamificação e análise de currículo
  current_star_level?: number; // Nível atual de estrelas (0 a 5)
  latest_analysis_id?: ObjectId; // Referência à última análise
  target_area?: string; // Área de foco profissional
  target_seniority?: string; // Nível desejado (Estágio, Júnior, Pleno, etc.)
  rewards_unlocked?: string[]; // Lista de recompensas desbloqueadas
  consent_public_profile?: boolean; // Permissão de uso anonimizado
}

export interface IUserPayload {
  _id: ObjectId;
  _username: string;
  _email: string;
  _avatar?: string;
}
