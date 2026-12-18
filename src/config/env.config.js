import dotenv from 'dotenv';

dotenv.config();

const required = ['PORT', 'MONGODB_URI', 'NODE_ENV'];
const missing = required.filter((key) => !process.env[key]?.trim());

if (missing.length) {
  throw new Error(
    `[CONFIG] Faltan variables de entorno obligatorias: ${missing.join(', ')}. ` +
    'Copiá .env.example a .env y completá los valores.'
  );
}

const port = Number(process.env.PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('[CONFIG] PORT debe ser un número entero entre 1 y 65535.');
}

const allowedEnvironments = ['development', 'production', 'test'];
if (!allowedEnvironments.includes(process.env.NODE_ENV)) {
  throw new Error(`[CONFIG] NODE_ENV debe ser uno de: ${allowedEnvironments.join(', ')}.`);
}

export const env = Object.freeze({
  PORT: port,
  MONGODB_URI: process.env.MONGODB_URI.trim(),
  NODE_ENV: process.env.NODE_ENV
});
