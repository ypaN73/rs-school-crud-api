import { userModel } from '../models/userModel';
import { isValidUUID, isValidUserData } from '../utils/validation';

export const userService = {
  getAllUsers() {
    return userModel.getAllUsers();
  },

  getUserById(id: string) {
    if (!isValidUUID(id)) {
      return { error: 'Invalid user ID', statusCode: 400 };
    }

    const user = userModel.getUserById(id);
    if (!user) {
      return { error: 'User not found', statusCode: 404 };
    }

    return { data: user, statusCode: 200 };
  },

  createUser(userData: any) {
    const validation = isValidUserData(userData);
    if (!validation.isValid) {
      return { error: validation.errors.join(', '), statusCode: 400 };
    }

    const newUser = userModel.createUser(userData);
    return { data: newUser, statusCode: 201 };
  },

  updateUser(id: string, userData: any) {
    if (!isValidUUID(id)) {
      return { error: 'Invalid user ID', statusCode: 400 };
    }

    const validation = isValidUserData(userData);
    if (!validation.isValid) {
      return { error: validation.errors.join(', '), statusCode: 400 };
    }

    const updatedUser = userModel.updateUser(id, userData);
    if (!updatedUser) {
      return { error: 'User not found', statusCode: 404 };
    }

    return { data: updatedUser, statusCode: 200 };
  },

  deleteUser(id: string) {
    if (!isValidUUID(id)) {
      return { error: 'Invalid user ID', statusCode: 400 };
    }

    const isDeleted = userModel.deleteUser(id);
    if (!isDeleted) {
      return { error: 'User not found', statusCode: 404 };
    }

    return { statusCode: 204 };
  }
};