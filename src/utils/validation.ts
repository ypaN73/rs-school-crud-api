import { validate as uuidValidate } from 'uuid';

export const isValidUUID = (id: string): boolean => uuidValidate(id);

export const isValidUserData = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data.username || typeof data.username !== 'string') {
    errors.push('Username is required and must be a string');
  }

  if (!data.age || typeof data.age !== 'number' || data.age <= 0) {
    errors.push('Age is required and must be a positive number');
  }

  if (!Array.isArray(data.hobbies) || !data.hobbies.every((hobby: any) => typeof hobby === 'string')) {
    errors.push('Hobbies must be an array of strings');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};