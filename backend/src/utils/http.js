function createError(statusCode, message, errors) {
  const error = new Error(message);
  error.statusCode = statusCode;

  if (errors) {
    error.errors = errors;
  }

  return error;
}

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function toBoolean(value) {
  return value === true || value === "true" || value === 1 || value === "1";
}

function normalizeTag(tag) {
  return String(tag || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "");
}

function parseTags(tags) {
  if (!tags) {
    return [];
  }

  const values = Array.isArray(tags) ? tags : String(tags).split(",");
  return Array.from(new Set(values.map(normalizeTag).filter(Boolean)));
}

module.exports = {
  asyncHandler,
  createError,
  normalizeTag,
  parseTags,
  toBoolean,
};
