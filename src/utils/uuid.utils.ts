import { v4 as uuidv4 } from 'uuid';
import {UUID} from 'mongodb';


function GenerateId(): string {
  return uuidv4();
}



export {
  GenerateId,
}
