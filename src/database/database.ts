import {MongoClient, Collection, Db, Document} from 'mongodb';
import {IUser} from '@models/user.model';
import {IAnalysisReport} from '@models/analysis-report.model';
import {IStarLevelConfig} from '@models/star-level-config.model';

require('dotenv').config();

const url: string = process.env.MONGO_URI!;
const client = new MongoClient(url);

interface IDatabase {
  db: Db | null;
  connection: MongoClient | null;
  collections: ICollections | null;
}

/**
 * @type {{collections: {[collection: string]: Collection}, connection: null, db: null}}
 */
const database: IDatabase = {
  db: null,
  connection: null,
  collections: null,
};

interface ICollections {
  users: Collection<IUser>;
  analysis_reports: Collection<IAnalysisReport>;
  star_levels_config: Collection<IStarLevelConfig>;
}

async function mountCollections(db: Db): Promise<ICollections> {
  return {
    users: db.collection('users'),
    analysis_reports: db.collection('analysis_reports'),
    star_levels_config: db.collection('star_levels_config'),
  };
}

type IDatabaseWithCollections = IDatabase & { collections: ICollections };

export async function GetDatabase(): Promise<IDatabaseWithCollections> {
  if (!database.connection) {
    database.connection = await client.connect();
    database.db = client.db('rpg-app');
    database.collections = await mountCollections(database.db);
  }
  return database as IDatabaseWithCollections;
}

export default { GetDatabase };
