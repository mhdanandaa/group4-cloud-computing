function required(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`[CONFIG] Environment variable ${name} belum di-set. Lihat backend/.env.example`);
    process.exit(1);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  dataFile: process.env.DATA_FILE || '',
  corsOrigins: required('CORS_ORIGIN').split(',').map((s) => s.trim()),
  admin: {
    username: required('ADMIN_USERNAME'),
    password: required('ADMIN_PASSWORD'),
    name: process.env.ADMIN_NAME || 'Administrator',
  },
};
