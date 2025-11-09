import http from 'http';
import dotenv from 'dotenv';
import { userService } from './services/userService';
import { sendResponse, sendError } from './utils/responses';

dotenv.config();

const PORT = process.env.PORT || 4000;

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
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }

    const { url, method } = req;

    if (url?.startsWith('/api/users')) {
      if (url === '/api/users' && method === 'GET') {
        const users = userService.getAllUsers();
        sendResponse(res, 200, users);

      } else if (url === '/api/users' && method === 'POST') {
        try {
          const body = await parseRequestBody(req);
          const result = userService.createUser(body);

          if (result.error) {
            sendError(res, result.statusCode, result.error);
          } else {
            sendResponse(res, result.statusCode, result.data);
          }
        } catch (error) {
          sendError(res, 400, 'Invalid JSON in request body');
        }

      } else if (url.match(/^\/api\/users\/[^/]+$/) && method === 'GET') {
        const userId = url.split('/')[3];
        const result = userService.getUserById(userId);

        if (result.error) {
          sendError(res, result.statusCode, result.error);
        } else {
          sendResponse(res, result.statusCode, result.data);
        }

      } else if (url.match(/^\/api\/users\/[^/]+$/) && method === 'PUT') {
        const userId = url.split('/')[3];
        try {
          const body = await parseRequestBody(req);
          const result = userService.updateUser(userId, body);

          if (result.error) {
            sendError(res, result.statusCode, result.error);
          } else {
            sendResponse(res, result.statusCode, result.data);
          }
        } catch (error) {
          sendError(res, 400, 'Invalid JSON in request body');
        }

      } else if (url.match(/^\/api\/users\/[^/]+$/) && method === 'DELETE') {
        const userId = url.split('/')[3];
        const result = userService.deleteUser(userId);

        if (result.error) {
          sendError(res, result.statusCode, result.error);
        } else {
          res.writeHead(204);
          res.end();
        }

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