const express = require('express');
const QRCode = require('qrcode');
const { requireAuthentication, requireCsrf } = require('../auth');

const minimumYear = 2000;
const maximumYear = 2200;
const maximumBatchSize = 200;

function isValidYear(year) {
  return Number.isInteger(year) && year >= minimumYear && year <= maximumYear;
}

function formatCode(type, sequence) {
  return `${type === 'kambing' ? 'K' : 'S'}${String(sequence).padStart(3, '0')}`;
}

function createCardsRouter(database) {
  const router = express.Router();
  const findLastSequence = database.prepare(
    'SELECT COALESCE(MAX(sequence_no), 0) AS last_sequence FROM cards WHERE type = ? AND year = ?'
  );
  const insertCard = database.prepare(
    'INSERT INTO cards (code, type, sequence_no, year) VALUES (?, ?, ?, ?)'
  );
  const findCard = database.prepare(
    'SELECT id, code, type, sequence_no AS sequence, year, created_at AS createdAt ' +
    'FROM cards WHERE code = ? AND year = ?'
  );
  const insertBatch = (type, year, quantity) => {
    database.exec('BEGIN IMMEDIATE');
    try {
      const lastSequence = findLastSequence.get(type, year).last_sequence;
      const cards = [];
      for (let offset = 1; offset <= quantity; offset += 1) {
        const sequence = lastSequence + offset;
        const code = formatCode(type, sequence);
        insertCard.run(code, type, sequence, year);
        cards.push({
          code,
          type,
          sequence,
          year
        });
      }
      database.exec('COMMIT');
      return cards;
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  };

  router.post('/batch', requireCsrf, requireAuthentication, async (request, response, next) => {
    try {
      const body = request.body || {};
      const { type, quantity, year } = body;
      if (type !== 'kambing' && type !== 'sapi') {
        return response.status(400).json({ error: 'Pilih jenis hewan kambing atau sapi.' });
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > maximumBatchSize) {
        return response.status(400).json({ error: 'Jumlah kartu harus antara 1 sampai 200.' });
      }
      if (!isValidYear(year)) {
        return response.status(400).json({ error: 'Tahun harus berupa angka antara 2000 sampai 2200.' });
      }

      const cards = insertBatch(type, year, quantity);
      const cardsWithQr = await Promise.all(cards.map(async (card) => ({
        ...card,
        qrDataUrl: await QRCode.toDataURL(card.code, {
          errorCorrectionLevel: 'M',
          margin: 1,
          width: 240
        })
      })));
      return response.status(201).json({
        message: `${cards.length} kartu berhasil dibuat.`,
        cards: cardsWithQr
      });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:code', requireAuthentication, async (request, response, next) => {
    try {
      const code = typeof request.params.code === 'string' ? request.params.code.toUpperCase() : '';
      const year = Number(request.query.year);
      if (!/^[KS]\d{3,}$/.test(code)) {
        return response.status(400).json({ error: 'Kode kartu tidak valid.' });
      }
      if (!isValidYear(year)) {
        return response.status(400).json({ error: 'Tahun wajib diisi untuk mencari kartu.' });
      }
      const card = findCard.get(code, year);
      if (!card) return response.status(404).json({ error: 'Kartu tidak terdaftar untuk tahun tersebut.' });

      const qrDataUrl = await QRCode.toDataURL(card.code, {
        errorCorrectionLevel: 'M',
        margin: 1,
        width: 240
      });
      return response.json({ card: { ...card, qrDataUrl } });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createCardsRouter };
