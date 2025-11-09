import { v4 as uuidv4 } from 'uuid';

export interface User {
  id: string;
  username: string;
  age: number;
  hobbies: string[];
}

let users: User[] = [];

export const userModel = {
  getAllUsers: (): User[] => users,

  getUserById: (id: string): User | undefined =>
    users.find(user => user.id === id),

  createUser: (userData: Omit<User, 'id'>): User => {
    const newUser: User = {
      id: uuidv4(),
      ...userData
    };
    users.push(newUser);
    return newUser;
  },

  updateUser: (id: string, userData: Omit<User, 'id'>): User | undefined => {
    const userIndex = users.findIndex(user => user.id === id);
    if (userIndex === -1) return undefined;

    users[userIndex] = { id, ...userData };
    return users[userIndex];
  },

  deleteUser: (id: string): boolean => {
    const userIndex = users.findIndex(user => user.id === id);
    if (userIndex === -1) return false;

    users.splice(userIndex, 1);
    return true;
  }
};