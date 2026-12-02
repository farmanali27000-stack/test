// Runs when no route matched the address
export const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// The complaints desk: every error ends up here
// It must have exactly 4 parameters, or Express won't treat it as an error handler
export const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || err.status || 500;
  let message = err.message;

  if (err.type === 'entity.parse.failed') {
    // The body was not valid JSON (for example a missing quote or comma)
    status = 400;
    message = 'Invalid JSON in request body';
  } else if (err.name === 'ValidationError') {
    // A Mongoose schema rule failed
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  } else if (err.name === 'CastError') {
    // For example an id that is not a real MongoDB id
    status = 400;
    message = 'Invalid id';
  } else if (err.name === 'MulterError') {
    // Upload problems, such as a file that is too big
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller' : err.message;
  } else if (err.code === 11000) {
    // MongoDB refused a duplicate value in a unique field
    status = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = `${field || 'Value'} already exists`;
  }

  // For real crashes: log the details for you, but show the user nothing sensitive
  if (status === 500) {
    console.error(err);
    message = 'Server error';
  }

  res.status(status).json({ message });
};
