// Express 4 does not catch rejected promises, so route handlers are wrapped in this.
module.exports = (handler) => (req, res, next) => handler(req, res, next).catch(next);
