import { ServerResponse } from 'http';

export const sendResponse = (res: ServerResponse, statusCode: number, data?: any) => {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

export const sendError = (res: ServerResponse, statusCode: number, message: string) => {
  sendResponse(res, statusCode, { error: message });
};