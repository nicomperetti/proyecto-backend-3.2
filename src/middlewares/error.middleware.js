export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode || 500;
  let message = error.message || 'Error interno del servidor.';

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Los datos enviados no cumplen las validaciones.';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'El identificador o dato enviado no es válido.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'Ya existe un registro con uno de los datos únicos enviados.';
  }

  if (statusCode >= 500) {
    console.error('[ERROR]', error);
    message = 'Error interno del servidor.';
  }

  res.status(statusCode).json({
    status: 'error',
    message,
    ...(error.details ? { details: error.details } : {})
  });
}
