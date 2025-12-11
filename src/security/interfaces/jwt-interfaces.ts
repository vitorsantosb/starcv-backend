import jwt from 'jsonwebtoken';
import {ObjectId} from 'mongodb';

export interface IPayload {
	_id: ObjectId | string,
	_username: string,
	_email: string,
}

export interface UserPayloadCustom extends jwt.JwtPayload {
	_id: string;
	_email: string;
	_username: string;
	_roles: string;
  _roleSlugs: string[];
}
