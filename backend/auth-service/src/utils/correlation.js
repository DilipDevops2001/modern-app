const { v4: uuidv4 } = require('uuid');

function correlationMiddleware(req, res, next) {
  const id = req.headers['x-request-id'] || uuidv4();
  req.correlationId = id;
  res.setHeader('X-Request-Id', id);
  next();
}

module.exports = correlationMiddleware;
