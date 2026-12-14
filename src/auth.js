const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');
const express = require('express');

const passwordRounds = 12;
const failedLogins = new Map();
const maxAttempts = 5;
const lockoutMs = 15 * 60 * 1000;
const dummyPasswordHash = bcrypt.hashSync(crypto.randomBytes(32).toString('hex'), passwordRounds);

function csrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function requireAuthentication(request, response, next) {
  if (!request.session.userId) {
    return response.status(401).json({ error: 'Sesi berakhir. Silakan masuk kembali.' });
  }
  return next();
}

function requireCsrf(request, response, next) {
  const expected = request.session.csrfToken;
  const received = request.get('X-CSRF-Token');
  if (!expected || !received || expected.length !== received.length ||
      !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received))) {
    return response.status(403).json({ error: 'Permintaan tidak dapat diverifikasi. Muat ulang halaman.' });
  }
  return next();
}

function validateCredentials(username, password) {
  if (typeof username !== 'string' || username.trim().length < 3 || username.trim().length > 32) {
    return 'Nama pengguna harus berisi 3 sampai 32 karakter.';
  }
  if (typeof password !== 'string' || password.length < 12 || password.length > 72) {
    return 'Kata sandi harus berisi 12 sampai 72 karakter.';
  }
  return null;
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    return 'Kata sandi harus berisi sedikitnya 12 karakter dan maksimal 72 byte UTF-8.';
  }
  return null;
}

function createAuthRouter(database) {
  const router = express.Router();
  const findUser = database.prepare('SELECT id, username, password_hash FROM users WHERE username = ?');
  const userCount = database.prepare('SELECT COUNT(*) AS count FROM users');
  const insertUser = database.prepare(
    'INSERT INTO users (username, password_hash) ' +
    'SELECT ?, ? WHERE NOT EXISTS (SELECT 1 FROM users)'
  );
  const updatePassword = database.prepare(
    "UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?"
  );

  router.get('/session', (request, response) => {
    if (!request.session.csrfToken) request.session.csrfToken = csrfToken();
    const user = request.session.userId
      ? database.prepare('SELECT username FROM users WHERE id = ?').get(request.session.userId)
      : null;
    response.json({
      authenticated: Boolean(user),
      username: user ? user.username : null,
      setupRequired: userCount.get().count === 0,
      csrfToken: request.session.csrfToken
    });
  });

  router.post('/auth/setup', requireCsrf, async (request, response, next) => {
    try {
      if (userCount.get().count !== 0) {
        return response.status(409).json({ error: 'Akun panitia sudah dibuat. Silakan masuk.' });
      }
      const body = request.body || {};
      const username = typeof body.username === 'string' ? body.username.trim() : '';
      const password = body.password;
      const validationError = validateCredentials(username, password);
      if (validationError) return response.status(400).json({ error: validationError });

      const hash = await bcrypt.hash(password, passwordRounds);
      const result = insertUser.run(username, hash);
      if (result.changes === 0) {
        return response.status(409).json({ error: 'Akun panitia sudah dibuat. Silakan masuk.' });
      }
      request.session.regenerate((error) => {
        if (error) return next(error);
        request.session.userId = Number(result.lastInsertRowid);
        request.session.csrfToken = csrfToken();
        return response.json({
          message: 'Akun panitia berhasil dibuat.',
          authenticated: true,
          csrfToken: request.session.csrfToken
        });
      });
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return response.status(409).json({ error: 'Nama pengguna sudah digunakan.' });
      }
      return next(error);
    }
  });

  router.post('/auth/login', requireCsrf, async (request, response, next) => {
    const ip = request.ip;
    const now = Date.now();
    const attempt = failedLogins.get(ip);
    if (attempt && attempt.blockedUntil > now) {
      const seconds = Math.ceil((attempt.blockedUntil - now) / 1000);
      return response.status(429).json({ error: `Terlalu banyak percobaan. Coba lagi dalam ${seconds} detik.` });
    }

    try {
      const body = request.body || {};
      const username = typeof body.username === 'string' ? body.username.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const user = findUser.get(username);
      const validPassword = user
        ? await bcrypt.compare(password, user.password_hash)
        : await bcrypt.compare(password, dummyPasswordHash);
      if (!user || !validPassword) {
        const failures = attempt && (!attempt.blockedUntil || attempt.blockedUntil > now)
          ? attempt.count
          : 0;
        const count = failures + 1;
        failedLogins.set(ip, {
          count,
          blockedUntil: count >= maxAttempts ? now + lockoutMs : 0
        });
        return response.status(401).json({ error: 'Nama pengguna atau kata sandi salah.' });
      }

      failedLogins.delete(ip);
      request.session.regenerate((error) => {
        if (error) return next(error);
        request.session.userId = user.id;
        request.session.csrfToken = csrfToken();
        return response.json({
          message: 'Berhasil masuk.',
          username: user.username,
          csrfToken: request.session.csrfToken
        });
      });
    } catch (error) {
      return next(error);
    }
  });

  router.post('/auth/logout', requireCsrf, requireAuthentication, (request, response, next) => {
    request.session.destroy((error) => {
      if (error) return next(error);
      response.clearCookie('qurban.sid');
      return response.json({ message: 'Anda berhasil keluar.' });
    });
  });

  router.post('/auth/password', requireCsrf, requireAuthentication, async (request, response, next) => {
    try {
      const body = request.body || {};
      const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
      const newPassword = body.newPassword;
      const validationError = validatePassword(newPassword);
      if (validationError) return response.status(400).json({ error: validationError });

      const user = database.prepare('SELECT id, password_hash FROM users WHERE id = ?').get(request.session.userId);
      if (!user || !(await bcrypt.compare(currentPassword, user.password_hash))) {
        return response.status(400).json({ error: 'Kata sandi saat ini tidak sesuai.' });
      }
      if (currentPassword === newPassword) {
        return response.status(400).json({ error: 'Kata sandi baru harus berbeda dari kata sandi saat ini.' });
      }

      updatePassword.run(await bcrypt.hash(newPassword, passwordRounds), user.id);
      return response.json({ message: 'Kata sandi berhasil diganti.' });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createAuthRouter, requireAuthentication, requireCsrf };
