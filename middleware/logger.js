const morgan = require('morgan');

// Custom token: response body size
morgan.token('body', (req) => {
  if (req.method === 'POST' || req.method === 'PUT') {
    return JSON.stringify(req.body).substring(0, 100);
  }
  return '-';
});

const devFormat =
  ':method :url :status :response-time ms - :res[content-length] | body: :body';
const prodFormat = ':remote-addr - :method :url :status :response-time ms';

const logger = morgan(
  process.env.NODE_ENV === 'production' ? prodFormat : devFormat
);

module.exports = logger;
