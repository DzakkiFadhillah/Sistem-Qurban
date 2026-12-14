const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { requireAuthentication, requireCsrf } = require('../auth');

function createBackupRouter(database, options) {
  const router = express.Router();
  const backupDirectory = options.backupDirectory;
  const databaseDirectory = path.dirname(databasePath(database));

  function databasePath(db) {
    return path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', '..', 'data'), 'qurban.sqlite');
  }

  function timestampName() {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  }

  function validateBackup(filePath) {
    let backup = null;
    try {
      backup = new DatabaseSync(filePath, { readOnly: true });
      const result = backup.prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('users', 'cards', 'registrations')"
      ).all();
      const names = result.map((row) => row.name);
      if (!names.includes('users') || !names.includes('cards') || !names.includes('registrations')) {
        throw new Error('File bukan backup database Sistem Qurban yang valid.');
      }
      return true;
    } finally {
      if (backup) backup.close();
    }
  }

  function createBackup(label) {
    fs.mkdirSync(backupDirectory, { recursive: true });
    const fileName = `backup-${label}-${timestampName()}.sqlite`;
    const filePath = path.join(backupDirectory, fileName);
    database.exec('PRAGMA wal_checkpoint(PASSIVE)');
    const escaped = filePath.replace(/'/g, "''");
    database.exec(`VACUUM INTO '${escaped}'`);
    validateBackup(filePath);
    return { fileName, filePath };
  }

  function cleanOldBackups() {
    fs.mkdirSync(backupDirectory, { recursive: true });
    const now = Date.now();
    const maximumAge = 30 * 24 * 60 * 60 * 1000;
    fs.readdirSync(backupDirectory)
      .filter((name) => /^backup-(manual|otomatis)-.*\.sqlite$/.test(name))
      .forEach((name) => {
        const filePath = path.join(backupDirectory, name);
        try {
          if (now - fs.statSync(filePath).mtimeMs > maximumAge) fs.unlinkSync(filePath);
        } catch (error) {
          console.error('Gagal menghapus backup lama:', error);
        }
      });
  }

  router.get('/backups', requireAuthentication, (request, response) => {
    fs.mkdirSync(backupDirectory, { recursive: true });
    const files = fs.readdirSync(backupDirectory)
      .filter((name) => /^\d{4}-.*\.sqlite$/.test(name) ||
        /^backup-(manual|otomatis)-.*\.sqlite$/.test(name))
      .map((name) => {
        const filePath = path.join(backupDirectory, name);
        const stat = fs.statSync(filePath);
        return { name, size: stat.size, modifiedAt: stat.mtime.toISOString() };
      })
      .sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
    return response.json({ backups: files, directory: backupDirectory });
  });

  router.post('/backups/manual', requireCsrf, requireAuthentication, (request, response, next) => {
    try {
      const backup = createBackup('manual');
      cleanOldBackups();
      return response.status(201).json({
        message: 'Backup manual berhasil dibuat.',
        fileName: backup.fileName
      });
    } catch (error) {
      return next(error);
    }
  });

  router.post('/backups/:fileName/restore', requireCsrf, requireAuthentication, (request, response, next) => {
    try {
      const fileName = path.basename(String(request.params.fileName));
      if (!/^backup-(manual|otomatis)-.*\.sqlite$/.test(fileName) &&
          !/^\d{4}-.*\.sqlite$/.test(fileName)) {
        return response.status(400).json({ error: 'Nama file backup tidak valid.' });
      }
      const filePath = path.join(backupDirectory, fileName);
      if (!fs.existsSync(filePath)) {
        return response.status(404).json({ error: 'File backup tidak ditemukan.' });
      }
      validateBackup(filePath);

      fs.mkdirSync(databaseDirectory, { recursive: true });
      const liveDatabase = path.join(databaseDirectory, 'qurban.sqlite');
      const safetyName = `backup-manual-pre-restore-${timestampName()}.sqlite`;
      const safetyPath = path.join(backupDirectory, safetyName);
      database.exec('PRAGMA wal_checkpoint(PASSIVE)');
      fs.copyFileSync(liveDatabase, safetyPath);

      const restoreMarker = path.join(databaseDirectory, 'restore-target');
      fs.writeFileSync(restoreMarker, filePath, 'utf8');

      response.json({
        message: 'Pemulihan dipersiapkan. Aplikasi akan restart dan menggunakan data backup.',
        safetyName
      });

      setTimeout(() => {
        if (typeof options.shutdown === 'function') options.shutdown(restoreMarker);
      }, 200);
    } catch (error) {
      return next(error);
    }
  });

  return {
    router,
    createAutomaticBackup() {
      fs.mkdirSync(backupDirectory, { recursive: true });
      const backup = createBackup('otomatis');
      cleanOldBackups();
      return backup;
    }
  };
}

module.exports = { createBackupRouter };
