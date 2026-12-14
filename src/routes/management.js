const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { requireAuthentication, requireCsrf } = require('../auth');

function createManagementRouter(database) {
  const router = express.Router();
  const allCardsSql =
    'SELECT c.id AS cardId, c.code, c.type, c.year, c.created_at AS createdAt, ' +
    'r.id AS registrationId, r.recipient_name AS recipientName, r.address, r.phone, ' +
    'r.slaughter_fee AS slaughterFee, r.meat_portions AS meatPortions, ' +
    'r.is_collected AS isCollected, r.registered_at AS registeredAt, r.collected_at AS collectedAt ' +
    'FROM cards c LEFT JOIN registrations r ON r.card_id = c.id';
  const findRegistration = database.prepare(
    'SELECT r.id AS registrationId, r.card_id AS cardId, c.code, c.type, c.year ' +
    'FROM registrations r JOIN cards c ON c.id = r.card_id WHERE r.id = ?'
  );
  const findSacrificers = database.prepare(
    'SELECT name FROM sacrificers WHERE registration_id = ? ORDER BY position'
  );

  function runTransaction(work) {
    database.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      database.exec('COMMIT');
      return result;
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  }

  router.get('/dashboard', requireAuthentication, (request, response, next) => {
    try {
      const year = Number(request.query.year);
      const yearFilter = Number.isInteger(year) && year >= 2000 && year <= 2200;
      const params = yearFilter ? [year] : [];
      const stats = {
        kambing: database.prepare(
        'SELECT COUNT(*) AS count FROM registrations r JOIN cards c ON c.id = r.card_id ' +
        'WHERE c.type = ?' + (yearFilter ? ' AND c.year = ?' : '')
      ).get(...(yearFilter ? ['kambing', year] : ['kambing'])).count,
        sapi: database.prepare(
        'SELECT COUNT(*) AS count FROM registrations r JOIN cards c ON c.id = r.card_id ' +
        'WHERE c.type = ?' + (yearFilter ? ' AND c.year = ?' : '')
        ).get(...(yearFilter ? ['sapi', year] : ['sapi'])).count,
        totalFee: database.prepare(
          'SELECT COALESCE(SUM(r.slaughter_fee), 0) AS total ' +
          'FROM registrations r JOIN cards c ON c.id = r.card_id' +
          (yearFilter ? ' WHERE c.year = ?' : '')
        ).get(...params).total,
        collected: database.prepare(
          'SELECT COUNT(*) AS count FROM registrations r JOIN cards c ON c.id = r.card_id ' +
          'WHERE r.is_collected = 1' + (yearFilter ? ' AND c.year = ?' : '')
        ).get(...params).count,
        notCollected: database.prepare(
          'SELECT COUNT(*) AS count FROM registrations r JOIN cards c ON c.id = r.card_id ' +
          'WHERE r.is_collected = 0' + (yearFilter ? ' AND c.year = ?' : '')
        ).get(...params).count
      };
      const years = database.prepare(
        'SELECT DISTINCT year FROM cards ORDER BY year DESC'
      ).all().map((row) => row.year);

      let requirements;
      const requirementPath = path.join(__dirname, '..', 'content', 'syarat-qurban.json');
      try {
        requirements = JSON.parse(fs.readFileSync(requirementPath, 'utf8'));
      } catch (error) {
        return next(error);
      }
      return response.json({ stats, years, requirements });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/registrations', requireAuthentication, (request, response) => {
    const search = typeof request.query.search === 'string'
      ? request.query.search.trim().toLowerCase()
      : '';
    const type = typeof request.query.type === 'string' ? request.query.type : '';
    const status = typeof request.query.status === 'string' ? request.query.status : '';
    const year = Number(request.query.year);

    const conditions = [];
    const params = [];
    if (search) {
      conditions.push('(LOWER(c.code) LIKE ? OR LOWER(r.recipient_name) LIKE ? OR LOWER(r.phone) LIKE ?)');
      const pattern = `%${search.replace(/[%_]/g, (character) => `\\${character}`)}%`;
      params.push(pattern, pattern, pattern);
    }
    if (type === 'kambing' || type === 'sapi') {
      conditions.push('c.type = ?');
      params.push(type);
    }
    if (status === 'belum') {
      conditions.push('r.is_collected = 0');
    } else if (status === 'sudah') {
      conditions.push('r.is_collected = 1');
    } else if (status === 'kosong') {
      conditions.push('r.id IS NULL');
    }
    if (Number.isInteger(year) && year >= 2000 && year <= 2200) {
      conditions.push('c.year = ?');
      params.push(year);
    }

    const sql = allCardsSql +
      (conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '') +
      ' ORDER BY c.year DESC, c.type, c.sequence_no';
    let rows = database.prepare(sql).all(...params);
    rows = rows.map((row) => {
      row.isCollected = Boolean(row.isCollected);
      if (row.registrationId) {
        row.sacrificers = findSacrificers.all(row.registrationId).map((item) => item.name);
      } else {
        row.sacrificers = [];
      }
      return row;
    });
    return response.json({ rows });
  });

  router.delete('/registrations/:id', requireCsrf, requireAuthentication, (request, response, next) => {
    try {
      if (!/^\d+$/.test(request.params.id)) {
        return response.status(400).json({ error: 'Nomor data pendaftaran tidak valid.' });
      }
      const id = Number(request.params.id);
      const existing = findRegistration.get(id);
      if (!existing) return response.status(404).json({ error: 'Data pendaftaran tidak ditemukan.' });
      runTransaction(() => {
        database.prepare('DELETE FROM registrations WHERE id = ?').run(id);
      });
      return response.json({
        message: `Data kartu ${existing.code} dikosongkan. Kartu tetap tersedia untuk didaftarkan kembali.`
      });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createManagementRouter };
