import { ObjectId } from 'mongodb';

/**
 * Converte uma string para ObjectId com validação
 * Útil para parâmetros de rota que devem ser ObjectIds
 * 
 * @param id - String ou ObjectId a ser convertido
 * @param paramName - Nome do parâmetro (para mensagens de erro)
 * @returns ObjectId válido
 * @throws Error se o ID não for um ObjectId válido
 */
export function toObjectId(id: string | ObjectId, paramName: string = 'id'): ObjectId {
  if (id instanceof ObjectId) {
    return id;
  }

  if (!ObjectId.isValid(id)) {
    throw new Error(`Invalid ${paramName} format: must be a valid ObjectId`);
  }

  return new ObjectId(id);
}

