import app from './app.js';
import { env } from './config/env.config.js';
import { connectDatabase } from './config/database.js';

async function bootstrap() {
  try {
    await connectDatabase();
    app.listen(env.PORT, () => {
      console.log(`[SERVER] ShipNow escuchando en http://localhost:${env.PORT} (${env.NODE_ENV}).`);
    });
  } catch (error) {
    console.error('[STARTUP] No se pudo iniciar ShipNow:', error.message);
    process.exit(1);
  }
}

bootstrap();
