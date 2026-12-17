export class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

export const badRequest = (message, details = null) => new HttpError(400, message, details);
export const notFound = message => new HttpError(404, message);
export const forbidden = message => new HttpError(403, message);
export const unauthorized = message => new HttpError(401, message);
