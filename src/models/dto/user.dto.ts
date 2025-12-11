import {IUserPayload} from '@models/user.model';
import { ObjectId } from 'mongodb';

class UserDTO {
  CreateUserPayload(_payloadData: IUserPayload){
    const _id = _payloadData._id instanceof ObjectId
      ? _payloadData._id.toString()
      : String(_payloadData._id);

    return {
      _id: _id,
      _username: _payloadData._username,
      _email: _payloadData._email,
      _avatar: _payloadData._avatar,
    }
  }
}

export default new UserDTO();
