const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');

const dataDirectory = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
const restoreMarker = path.join(dataDirectory, 'restore-target');
if (fs.existsSync(restoreMarker)) {
  try {
    const backupPath = fs.readFileSync(restoreMarker, 'utf8').trim();
    const liveDatabase = path.join(dataDirectory, 'qurban.sqlite');
    if (!fs.existsSync(backupPath)) throw new Error(`File backup pemulihan tidak ditemukan: ${backupPath}`);
    fs.copyFileSync(backupPath, liveDatabase);
    for (const suffix of ['-wal', '-shm']) {
      const sidecar = `${liveDatabase}${suffix}`;
      if (fs.existsSync(sidecar)) fs.unlinkSync(sidecar);
    }
    fs.unlinkSync(restoreMarker);
    console.log(`Pemulihan selesai dari ${backupPath}`);
  } catch (error) {
    console.error('Pemulihan database gagal:', error);
  }
}

const database = require('./db/database');
const SqliteSessionStore = require('./session-store');
const { createBackupRouter } = require('./routes/backups');
const { createAuthRouter } = require('./auth');
const { createCardsRouter } = require('./routes/cards');
const { createRegistrationRouter } = require('./routes/registrations');
const { createManagementRouter } = require('./routes/management');
const { createReportsRouter } = require('./routes/reports');

const app = express();
const port = Number(process.env.PORT) || 3000;
const sessionStore = new SqliteSessionStore(database);

function getSessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const dataDirectory = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
  const secretPath = path.join(dataDirectory, 'session-secret');
  try {
    return fs.readFileSync(secretPath, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const secret = crypto.randomBytes(48).toString('hex');
    try {
      fs.writeFileSync(secretPath, secret, { flag: 'wx' });
      return secret;
    } catch (writeError) {
      if (writeError.code !== 'EEXIST') throw writeError;
      return fs.readFileSync(secretPath, 'utf8');
    }
  }
}

app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'none'"]
    }
  }
}));
app.use(express.json({ limit: '16kb' }));
app.use(session({
  name: 'qurban.sid',
  secret: getSessionSecret(),
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    sameSite: 'strict',
    secure: false,
    maxAge: 12 * 60 * 60 * 1000
  }
}));
app.use(express.static(path.join(__dirname, '..', 'public'), {
  index: 'index.html',
  maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0
}));
app.use('/api', createAuthRouter(database));
app.use('/api/cards', createCardsRouter(database));
app.use('/api', createRegistrationRouter(database));
app.use('/api', createManagementRouter(database));
app.use('/api/reports', createReportsRouter(database));
const backupDirectory = path.resolve(process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups'));
let serverReference = null;
const backupApi = createBackupRouter(database, {
  backupDirectory,
  shutdown(markerPath) {
    if (!serverReference) return;
    serverReference.close(() => {
      database.close();
      process.exit(0);
    });
  }
});
app.use('/api', backupApi.router);

app.get('/api/health', (request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api', (request, response) => {
  response.status(404).json({ error: 'Alamat API tidak ditemukan.' });
});

app.use((error, request, response, next) => {
  console.error('Kesalahan aplikasi:', error);
  if (response.headersSent) return next(error);
  return response.status(500).json({ error: 'Terjadi kesalahan. Silakan coba kembali.' });
});

const cleanupTimer = setInterval(() => {
  try {
    sessionStore.clearExpiredSessions();
  } catch (error) {
    console.error('Gagal membersihkan sesi kedaluwarsa:', error);
  }
}, 60 * 60 * 1000);
cleanupTimer.unref();

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`Sistem Qurban berjalan di http://127.0.0.1:${port}`);
});
serverReference = server;

const backupTimer = setInterval(() => {
  try {
    const backup = backupApi.createAutomaticBackup();
    console.log(`Backup otomatis dibuat: ${backup.fileName}`);
  } catch (error) {
    console.error('Backup otomatis gagal:', error);
  }
}, 30 * 60 * 1000);
backupTimer.unref();

function shutdown() {
  server.close(() => {
    database.close();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
