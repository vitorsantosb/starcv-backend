import {IUser} from '@models/user.model';
import {GetDatabase} from '@database/database';
import {ObjectId} from 'mongodb';

class UserRepository {
  async StoreUser(userdata: IUser) {
    const {collections} = await GetDatabase();

    return collections.users.insertOne(userdata);
  }

  async VerifyUserExistsByEmail(_email: string) {
    const {collections} = await GetDatabase();

    return collections.users.countDocuments(
      {
        _email: _email
      },
    );
  }

  async GetUserDataById(_id: string | ObjectId) {
    const {collections} = await GetDatabase();

    // Se já for ObjectId, usa diretamente (caso comum - vem do authMiddleware)
    // Caso contrário, converte string para ObjectId (casos legados)
    const objectId = _id instanceof ObjectId ? _id : new ObjectId(_id);

    return collections.users.findOne(
      {
        _id: objectId
      }
    );
  }

  async GetUserDataByEmail(_email: string) {
    const {collections} = await GetDatabase();

    return collections.users.findOne({
      _email: _email
    });
  }

  async UpdateUserPassword(_id: string | ObjectId, _newPassword: string) {
    const {collections} = await GetDatabase();

    const objectId = _id instanceof ObjectId ? _id : new ObjectId(_id);

    return await collections.users.updateOne(
      {
        _id: objectId,
      },
      {
        $set: {
          _password_hash: _newPassword
        }
      }
    );
  }
}

export default new UserRepository();
