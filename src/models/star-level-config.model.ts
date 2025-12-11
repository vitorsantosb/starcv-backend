import {Document, ObjectId} from 'mongodb';

export interface IStarLevelConfig {
  _id?: ObjectId;
  level: number; // 0 a 5
  title: string;
  min_ats_score: number;
  goals_for_next: string[];
  reward: string;
  created_at?: Date;
}

