import http from 'http';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const PORT = process.env.PORT || 4000;

// In-memory database
let users: any[] = [];

interface User {
  id: string;
  username: string;
  age: number;
  hobbies: string[];
}

const isValidUUID = (id: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};

const isValidUserData = (data: any): { isValid: boolean; errors: string[] } => {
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

const sendResponse = (res: http.ServerResponse, statusCode: number, data?: any) => {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

const sendError = (res: http.ServerResponse, statusCode: number, message: string) => {
  sendResponse(res, statusCode, { error: message });
};

const parseRequestBody = (req: http.IncomingMessage): Promise<any> => {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(new Error('Invalid JSON'));
      }
    });
  });
};

const server = http.createServer(async (req, res) => {
  try {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    const { url, method } = req;

    // Check if URL is defined
    if (!url) {
      sendError(res, 404, 'Endpoint not found');
      return;
    }

    // Обработка /api/users
    if (url.startsWith('/api/users')) {
      if (url === '/api/users' && method === 'GET') {
        // GET all users
        sendResponse(res, 200, users);

      } else if (url === '/api/users' && method === 'POST') {
        // POST create user
        try {
          const body = await parseRequestBody(req);
          const validation = isValidUserData(body);

          if (!validation.isValid) {
            sendError(res, 400, validation.errors.join(', '));
            return;
          }

          const newUser: User = {
            id: uuidv4(),
            username: body.username,
            age: body.age,
            hobbies: body.hobbies
          };

          users.push(newUser);
          sendResponse(res, 201, newUser);

        } catch (error) {
          sendError(res, 400, 'Invalid JSON in request body');
        }

      } else if (url.match(/^\/api\/users\/[^/]+$/) && method === 'GET') {
        // GET user by ID
        const urlParts = url.split('/');
        const userId = urlParts[3];

        if (!userId || !isValidUUID(userId)) {
          sendError(res, 400, 'Invalid user ID');
          return;
        }

        const user = users.find(u => u.id === userId);
        if (!user) {
          sendError(res, 404, 'User not found');
          return;
        }

        sendResponse(res, 200, user);

      } else if (url.match(/^\/api\/users\/[^/]+$/) && method === 'PUT') {
        // PUT update user
        const urlParts = url.split('/');
        const userId = urlParts[3];

        if (!userId || !isValidUUID(userId)) {
          sendError(res, 400, 'Invalid user ID');
          return;
        }

        try {
          const body = await parseRequestBody(req);
          const validation = isValidUserData(body);

          if (!validation.isValid) {
            sendError(res, 400, validation.errors.join(', '));
            return;
          }

          const userIndex = users.findIndex(u => u.id === userId);
          if (userIndex === -1) {
            sendError(res, 404, 'User not found');
            return;
          }

          const updatedUser: User = {
            id: userId,
            username: body.username,
            age: body.age,
            hobbies: body.hobbies
          };

          users[userIndex] = updatedUser;
          sendResponse(res, 200, updatedUser);

        } catch (error) {
          sendError(res, 400, 'Invalid JSON in request body');
        }

      } else if (url.match(/^\/api\/users\/[^/]+$/) && method === 'DELETE') {
        // DELETE user
        const urlParts = url.split('/');
        const userId = urlParts[3];

        if (!userId || !isValidUUID(userId)) {
          sendError(res, 400, 'Invalid user ID');
          return;
        }

        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) {
          sendError(res, 404, 'User not found');
          return;
        }

        users.splice(userIndex, 1);
        res.writeHead(204);
        res.end();

      } else {
        sendError(res, 404, 'Endpoint not found');
      }
    } else {
      sendError(res, 404, 'Endpoint not found');
    }

  } catch (error) {
    console.error('Server error:', error);
    sendError(res, 500, 'Internal server error');
  }
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default server;