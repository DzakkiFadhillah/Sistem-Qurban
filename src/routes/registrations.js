const express = require('express');
const { requireAuthentication, requireCsrf } = require('../auth');

const minimumYear = 2000;
const maximumYear = 2200;
const maximumFee = 100000000;
const codePattern = /^[KS]\d{3,}$/;

function isValidYear(year) {
  return Number.isInteger(year) && year >= minimumYear && year <= maximumYear;
}

function normalizeCode(code) {
  return typeof code === 'string' ? code.trim().toUpperCase() : '';
}

function validateRegistration(body, type) {
  const recipientName = typeof body.recipientName === 'string' ? body.recipientName.trim() : '';
  const address = typeof body.address === 'string' ? body.address.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const meatPortions = typeof body.meatPortions === 'string' ? body.meatPortions.trim() : '';
  const slaughterFee = body.slaughterFee;

  if (!recipientName || recipientName.length > 120) {
    return { error: 'Nama penerima wajib diisi dan maksimal 120 karakter.' };
  }
  if (address.length > 500) return { error: 'Alamat maksimal 500 karakter.' };
  if (phone.length > 30) return { error: 'Nomor telepon maksimal 30 karakter.' };
  if (meatPortions.length > 100) return { error: 'Bagian daging maksimal 100 karakter.' };
  if (!Number.isInteger(slaughterFee) || slaughterFee < 0 || slaughterFee > maximumFee) {
    return { error: 'Uang potong harus berupa angka Rp0 sampai Rp100.000.000.' };
  }
  if (!Array.isArray(body.sacrificers) ||
      body.sacrificers.some((name) => typeof name !== 'string')) {
    return { error: 'Daftar nama pengurban tidak valid.' };
  }
  if (!body.sacrificers[0] || !body.sacrificers[0].trim()) {
    return { error: 'Nama pengurban pertama wajib diisi.' };
  }

  const sacrificers = body.sacrificers.map((name) => name.trim()).filter(Boolean);
  const maximumCount = type === 'kambing' ? 1 : 7;
  if (sacrificers.length < 1 || sacrificers.length > maximumCount ||
      body.sacrificers.length > maximumCount) {
    return {
      error: type === 'kambing'
        ? 'Kambing/domba harus memiliki tepat satu nama pengurban.'
        : 'Sapi harus memiliki satu sampai tujuh nama pengurban.'
    };
  }
  if (sacrificers.some((name) => name.length > 120)) {
    return { error: 'Setiap nama pengurban maksimal 120 karakter.' };
  }

  return {
    value: {
      recipientName,
      address,
      phone,
      slaughterFee,
      meatPortions,
      sacrificers
    }
  };
}

function createRegistrationRouter(database) {
  const router = express.Router();
  const findCard = database.prepare(
    'SELECT id, code, type, year FROM cards WHERE code = ? AND year = ?'
  );
  const findRegistration = database.prepare(
    'SELECT id, card_id AS cardId, recipient_name AS recipientName, address, phone, ' +
    'slaughter_fee AS slaughterFee, meat_portions AS meatPortions, is_collected AS isCollected, ' +
    'registered_at AS registeredAt, collected_at AS collectedAt, updated_at AS updatedAt ' +
    'FROM registrations WHERE card_id = ?'
  );
  const findRegistrationById = database.prepare(
    'SELECT r.id, r.card_id AS cardId, c.type FROM registrations r ' +
    'JOIN cards c ON c.id = r.card_id WHERE r.id = ?'
  );
  const findSacrificers = database.prepare(
    'SELECT name FROM sacrificers WHERE registration_id = ? ORDER BY position'
  );
  const insertRegistration = database.prepare(
    'INSERT INTO registrations (card_id, recipient_name, address, phone, slaughter_fee, meat_portions) ' +
    'VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertSacrificer = database.prepare(
    'INSERT INTO sacrificers (registration_id, position, name) VALUES (?, ?, ?)'
  );
  const updateRegistration = database.prepare(
    "UPDATE registrations SET recipient_name = ?, address = ?, phone = ?, slaughter_fee = ?, " +
    "meat_portions = ?, updated_at = datetime('now') WHERE id = ?"
  );
  const deleteSacrificers = database.prepare('DELETE FROM sacrificers WHERE registration_id = ?');
  const findCollectionState = database.prepare(
    'SELECT card_id AS cardId, is_collected AS isCollected FROM registrations WHERE id = ?'
  );
  const markCollected = database.prepare(
    "UPDATE registrations SET is_collected = 1, collected_at = datetime('now'), " +
    "updated_at = datetime('now') WHERE id = ? AND is_collected = 0"
  );
  const findCardById = database.prepare('SELECT id, code, type, year FROM cards WHERE id = ?');

  function getScanResult(card) {
    const registration = findRegistration.get(card.id);
    if (!registration) return { card, registration: null };
    registration.sacrificers = findSacrificers.all(registration.id).map((row) => row.name);
    registration.isCollected = Boolean(registration.isCollected);
    return { card, registration };
  }

  function insertSacrificerRows(registrationId, names) {
    names.forEach((name, index) => insertSacrificer.run(registrationId, index + 1, name));
  }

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

  router.get('/scan/:code', requireAuthentication, (request, response) => {
    const code = normalizeCode(request.params.code);
    const year = Number(request.query.year);
    if (!codePattern.test(code)) {
      return response.status(400).json({ error: 'Kode kartu tidak valid.' });
    }
    if (!isValidYear(year)) {
      return response.status(400).json({ error: 'Tahun wajib diisi untuk memindai kartu.' });
    }
    const card = findCard.get(code, year);
    if (!card) {
      return response.status(404).json({
        error: `Kartu ${code} tidak terdaftar untuk tahun ${year}. Periksa kode dan tahun, atau cetak kartu terlebih dahulu.`
      });
    }
    return response.json(getScanResult(card));
  });

  router.post('/registrations', requireCsrf, requireAuthentication, (request, response, next) => {
    try {
      const body = request.body || {};
      const code = normalizeCode(body.code);
      const year = body.year;
      if (!codePattern.test(code)) {
        return response.status(400).json({ error: 'Kode kartu tidak valid.' });
      }
      if (!isValidYear(year)) {
        return response.status(400).json({ error: 'Tahun kartu tidak valid.' });
      }
      const card = findCard.get(code, year);
      if (!card) return response.status(404).json({ error: 'Kartu tidak terdaftar. Pindai kartu yang valid.' });
      const validation = validateRegistration(body, card.type);
      if (validation.error) return response.status(400).json({ error: validation.error });

      const registrationId = runTransaction(() => {
        if (findRegistration.get(card.id)) {
          const error = new Error('Data kartu ini sudah tersimpan. Pindai ulang untuk melihat atau mengeditnya.');
          error.status = 409;
          throw error;
        }
        const values = validation.value;
        const result = insertRegistration.run(
          card.id,
          values.recipientName,
          values.address,
          values.phone,
          values.slaughterFee,
          values.meatPortions
        );
        const id = Number(result.lastInsertRowid);
        insertSacrificerRows(id, values.sacrificers);
        return id;
      });
      const createdCard = findCard.get(code, year);
      return response.status(201).json({
        message: `Data kartu ${code} berhasil disimpan.`,
        ...getScanResult(createdCard),
        registrationId
      });
    } catch (error) {
      if (error.status === 409) return response.status(409).json({ error: error.message });
      return next(error);
    }
  });

  router.post('/registrations/:id/collect', requireCsrf, requireAuthentication, (request, response, next) => {
    try {
      if (!/^\d+$/.test(request.params.id)) {
        return response.status(400).json({ error: 'Nomor data pendaftaran tidak valid.' });
      }
      const id = Number(request.params.id);
      const cardId = runTransaction(() => {
        const registration = findCollectionState.get(id);
        if (!registration) {
          const error = new Error('Data pendaftaran tidak ditemukan.');
          error.status = 404;
          throw error;
        }
        if (registration.isCollected) {
          const error = new Error('Pengambilan kartu ini sudah pernah dicatat.');
          error.status = 409;
          throw error;
        }
        const result = markCollected.run(id);
        if (result.changes !== 1) {
          const error = new Error('Status pengambilan berubah. Pindai ulang kartu untuk melihat data terbaru.');
          error.status = 409;
          throw error;
        }
        return registration.cardId;
      });
      const card = findCardById.get(cardId);
      return response.json({
        message: `Pengambilan kartu ${card.code} berhasil dicatat.`,
        ...getScanResult(card)
      });
    } catch (error) {
      if (error.status) return response.status(error.status).json({ error: error.message });
      return next(error);
    }
  });

  router.put('/registrations/:id', requireCsrf, requireAuthentication, (request, response, next) => {
    try {
      if (!/^\d+$/.test(request.params.id)) {
        return response.status(400).json({ error: 'Nomor data pendaftaran tidak valid.' });
      }
      const id = Number(request.params.id);
      const existing = findRegistrationById.get(id);
      if (!existing) return response.status(404).json({ error: 'Data pendaftaran tidak ditemukan.' });
      const validation = validateRegistration(request.body || {}, existing.type);
      if (validation.error) return response.status(400).json({ error: validation.error });

      runTransaction(() => {
        const values = validation.value;
        updateRegistration.run(
          values.recipientName,
          values.address,
          values.phone,
          values.slaughterFee,
          values.meatPortions,
          id
        );
        deleteSacrificers.run(id);
        insertSacrificerRows(id, values.sacrificers);
      });

      const card = findCardById.get(existing.cardId);
      return response.json({
        message: 'Data pendaftaran berhasil diperbarui.',
        ...getScanResult(card)
      });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createRegistrationRouter };
