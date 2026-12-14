import fs from 'fs';
import path from 'path';

for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.resolve(process.cwd(), envFile);
  if (fs.existsSync(fullPath) && typeof (process as any).loadEnvFile === 'function') {
    (process as any).loadEnvFile(fullPath);
  }
}
