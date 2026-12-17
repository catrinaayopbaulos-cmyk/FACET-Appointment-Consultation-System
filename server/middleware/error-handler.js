import { ValidationError } from '../../client/js/modules/logic.js';
import { HttpError } from '../utils/http-error.js';

/** Must be registered last: converts thrown errors into one JSON shape. */
export default function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  let status = 500;
  let payload = { error: 'Unexpected server error.' };

  if (error instanceof ValidationError) {
    status = 400;
    payload = { error: error.message, field: error.field };
  } else if (error instanceof HttpError) {
    status = error.status;
    payload = { error: error.message };
    if (error.details) payload.details = error.details;
  } else if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    status = 400;
    payload = { error: 'Malformed JSON body.' };
  }

  if (status >= 500) console.error('[FACET error]', error);
  res.status(status).json(payload);
}
