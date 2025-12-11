import {IAnalysisReport} from '@models/analysis-report.model';
import {GetDatabase} from '@database/database';
import {ObjectId} from 'mongodb';

class AnalysisReportRepository {
  async CreateAnalysisReport(report: IAnalysisReport) {
    const {collections} = await GetDatabase();
    return collections.analysis_reports.insertOne(report);
  }

  async GetAnalysisReportById(_id: string | ObjectId) {
    const {collections} = await GetDatabase();
    const objectId = _id instanceof ObjectId ? _id : new ObjectId(_id);
    return collections.analysis_reports.findOne({_id: objectId});
  }

  async UpdateAnalysisReport(_id: string | ObjectId, updateData: Partial<IAnalysisReport>) {
    const {collections} = await GetDatabase();
    const objectId = _id instanceof ObjectId ? _id : new ObjectId(_id);
    return collections.analysis_reports.updateOne(
      {_id: objectId},
      {
        $set: {
          ...updateData,
          updated_at: new Date()
        }
      }
    );
  }

  async GetAnalysisReportsByUserId(userId: string | ObjectId) {
    const {collections} = await GetDatabase();
    const objectId = userId instanceof ObjectId ? userId : new ObjectId(userId);
    return collections.analysis_reports.find({user_id: objectId}).toArray();
  }
}

export default new AnalysisReportRepository();

