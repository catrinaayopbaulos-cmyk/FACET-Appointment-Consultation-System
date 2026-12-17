import { notFound } from '../utils/http-error.js';

export default function notFoundHandler(req, res, next) {
  next(notFound(`No route matches ${req.method} ${req.originalUrl}`));
}
