const express = require('express');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const { requireAuthentication } = require('../auth');

function createReportsRouter(database) {
  const router = express.Router();

  const findSacrificers = database.prepare(
    'SELECT name FROM sacrificers WHERE registration_id = ? ORDER BY position'
  );

  function getReportRows(query) {
    const search = typeof query.search === 'string' ? query.search.trim().toLowerCase() : '';
    const type = typeof query.type === 'string' ? query.type : '';
    const status = typeof query.status === 'string' ? query.status : '';
    const year = Number(query.year);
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
    if (status === 'belum') conditions.push('r.is_collected = 0');
    else if (status === 'sudah') conditions.push('r.is_collected = 1');
    else if (status === 'kosong') conditions.push('r.id IS NULL');
    if (Number.isInteger(year) && year >= 2000 && year <= 2200) {
      conditions.push('c.year = ?');
      params.push(year);
    }

    const sql =
      'SELECT c.id AS cardId, c.code, c.type, c.year, c.created_at AS createdAt, ' +
      'r.id AS registrationId, r.recipient_name AS recipientName, r.address, r.phone, ' +
      'r.slaughter_fee AS slaughterFee, r.meat_portions AS meatPortions, ' +
      'r.is_collected AS isCollected, r.registered_at AS registeredAt, r.collected_at AS collectedAt ' +
      'FROM cards c LEFT JOIN registrations r ON r.card_id = c.id' +
      (conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '') +
      ' ORDER BY c.year DESC, c.type, c.sequence_no';

    return database.prepare(sql).all(...params).map((row) => {
      row.isCollected = Boolean(row.isCollected);
      row.sacrificers = row.registrationId
        ? findSacrificers.all(row.registrationId).map((item) => item.name)
        : [];
      return row;
    });
  }

  function getReportTitle(query) {
    const year = Number(query.year);
    const yearLabel = Number.isInteger(year) && year >= 2000 && year <= 2200
      ? `Tahun ${year}`
      : 'Semua Tahun';
    return `Laporan Qurban - ${yearLabel}`;
  }

  function formatRupiah(amount) {
    return `Rp ${new Intl.NumberFormat('id-ID').format(amount || 0)}`;
  }

  function formatDate(value) {
    if (!value) return '-';
    const date = new Date(value.replace(' ', 'T') + 'Z');
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  router.get('/pdf', requireAuthentication, (request, response, next) => {
    try {
      const rows = getReportRows(request.query);
      const title = getReportTitle(request.query);
      const printedAt = new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'long',
        timeStyle: 'short'
      }).format(new Date());
      const totalFee = rows.reduce((total, row) => total + (row.slaughterFee || 0), 0);
      const collectedCount = rows.filter((row) => row.isCollected).length;

      response.setHeader('Content-Type', 'application/pdf');
      response.setHeader(
        'Content-Disposition',
        'attachment; filename="laporan-qurban.pdf"'
      );

      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margins: { top: 42, bottom: 42, left: 36, right: 36 },
        bufferPages: true,
        info: { Title: title, Author: "Masjid Jami' Al Anwar" }
      });
      doc.pipe(response);

      doc.font('Helvetica-Bold').fontSize(15).text("LAPORAN QURBAN MASJID JAMI' AL ANWAR", {
        align: 'center'
      });
      doc.moveDown(0.2);
      doc.font('Helvetica-Bold').fontSize(11).text(title, { align: 'center' });
      doc.moveDown(0.2);
      doc.font('Helvetica').fontSize(8).text(`Tanggal cetak: ${printedAt}`, { align: 'right' });
      doc.moveDown(0.5);

      const table = {
        x: 36,
        width: 766,
        y: doc.y,
        rowHeight: 34,
        headerHeight: 24,
        columns: [
          { key: 'code', label: 'Kode', width: 46 },
          { key: 'type', label: 'Jenis', width: 64 },
          { key: 'recipient', label: 'Nama Penerima', width: 112 },
          { key: 'sacrificers', label: 'Nama Pengurban', width: 170 },
          { key: 'phone', label: 'Telepon', width: 76 },
          { key: 'fee', label: 'Uang Potong', width: 82 },
          { key: 'portion', label: 'Bagian Daging', width: 92 },
          { key: 'status', label: 'Status', width: 76 },
          { key: 'time', label: 'Waktu Ambil', width: 48 }
        ]
      };

      function drawHeader(y) {
        let x = table.x;
        doc.rect(table.x, y, table.width, table.headerHeight).fillAndStroke('#176b45', '#176b45');
        doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(7);
        table.columns.forEach((column) => {
          doc.text(column.label, x + 3, y + 7, {
            width: column.width - 6,
            height: table.headerHeight - 10,
            align: 'left'
          });
          x += column.width;
        });
      }

      function drawFooterOnEveryPage() {
        const range = doc.bufferedPageRange();
        for (let pageNumber = range.start; pageNumber < range.start + range.count; pageNumber += 1) {
          doc.switchToPage(pageNumber);
          doc.font('Helvetica').fontSize(8).fillColor('#61736a');
          doc.text(`Halaman ${pageNumber - range.start + 1} dari ${range.count}`, 36, 560, {
            width: 766,
            align: 'right'
          });
        }
      }

      let y = table.y;
      drawHeader(y);
      y += table.headerHeight;

      rows.forEach((row) => {
        const values = {
          code: row.code,
          type: row.type ? row.type[0].toUpperCase() + row.type.slice(1) : '',
          recipient: row.recipientName || '-',
          sacrificers: row.sacrificers.length ? row.sacrificers.join(', ') : '-',
          phone: row.phone || '-',
          fee: formatRupiah(row.slaughterFee),
          portion: row.meatPortions || '-',
          status: !row.registrationId ? 'KARTU KOSONG' : row.isCollected ? 'SUDAH AMBIL' : 'BELUM AMBIL',
          time: row.collectedAt ? formatDate(row.collectedAt) : '-'
        };

        let dynamicRowHeight = table.rowHeight;
        table.columns.forEach((column) => {
          doc.font('Helvetica').fontSize(7);
          const textHeight = doc.heightOfString(String(values[column.key] ?? '-'), {
            width: column.width - 6,
            lineGap: 0
          });
          dynamicRowHeight = Math.max(dynamicRowHeight, textHeight + 10);
        });
        dynamicRowHeight = Math.min(dynamicRowHeight, 68);

        if (y + dynamicRowHeight > 550) {
          doc.addPage();
          y = 42;
          drawHeader(y);
          y += table.headerHeight;
        }

        let x = table.x;
        table.columns.forEach((column) => {
          doc.rect(x, y, column.width, dynamicRowHeight)
            .fillAndStroke('#ffffff', '#cbd8ce');
          doc.fillColor('#18352a').font('Helvetica').fontSize(7);
          doc.text(String(values[column.key] ?? '-'), x + 3, y + 5, {
            width: column.width - 6,
            height: dynamicRowHeight - 8,
            ellipsis: true,
            lineBreak: true
          });
          x += column.width;
        });
        y += dynamicRowHeight;
      });

      if (y + 60 > 550) {
        doc.addPage();
        y = 42;
      }
      doc.moveTo(table.x, y + 8).lineTo(table.x + table.width, y + 8).stroke('#176b45');
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#18352a');
      doc.text(
        `TOTAL: ${rows.length} kartu | ${collectedCount} sudah ambil | ` +
        `${rows.filter((row) => row.registrationId && !row.isCollected).length} belum ambil | ` +
        `Uang potong ${formatRupiah(totalFee)}`,
        table.x,
        y + 16,
        { width: table.width, align: 'right' }
      );

      drawFooterOnEveryPage();
      doc.end();
    } catch (error) {
      return next(error);
    }
  });

  router.get('/excel', requireAuthentication, async (request, response, next) => {
    try {
      const rows = getReportRows(request.query);
      const title = getReportTitle(request.query);
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "Masjid Jami' Al Anwar";
      workbook.created = new Date();
      const sheet = workbook.addWorksheet('Laporan Qurban', {
        pageSetup: {
          orientation: 'landscape',
          paperSize: 9,
          fitToPage: true,
          fitToWidth: 1,
          margins: { left: 0.25, right: 0.25, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 }
        }
      });

      sheet.mergeCells('A1:J1');
      sheet.getCell('A1').value = "LAPORAN QURBAN MASJID JAMI' AL ANWAR";
      sheet.getCell('A1').alignment = { horizontal: 'center' };
      sheet.getCell('A1').font = { bold: true, size: 16, color: { argb: 'FF176B45' } };
      sheet.mergeCells('A2:J2');
      sheet.getCell('A2').value = title;
      sheet.getCell('A2').alignment = { horizontal: 'center' };
      sheet.mergeCells('A3:J3');
      sheet.getCell('A3').value =
        `Tanggal cetak: ${new Intl.DateTimeFormat('id-ID', {
          dateStyle: 'long',
          timeStyle: 'short'
        }).format(new Date())}`;
      sheet.getCell('A3').alignment = { horizontal: 'right' };

      const headerRow = 5;
      const headers = [
        'Kode', 'Jenis', 'Nama Penerima', 'Nama Pengurban', 'Alamat', 'Telepon',
        'Uang Potong', 'Bagian Daging', 'Status', 'Waktu Ambil'
      ];
      sheet.addRow([]);
      sheet.addRow(headers);
      const actualHeader = sheet.getRow(headerRow);
      actualHeader.height = 28;
      actualHeader.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF176B45' } };
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        cell.border = {
          top: { style: 'thin' }, left: { style: 'thin' },
          bottom: { style: 'thin' }, right: { style: 'thin' }
        };
      });

      rows.forEach((row) => {
        const excelRow = sheet.addRow([
          row.code,
          row.type,
          row.recipientName || '',
          row.sacrificers.join('\n'),
          row.address || '',
          row.phone || '',
          row.slaughterFee || 0,
          row.meatPortions || '',
          !row.registrationId ? 'KARTU KOSONG' : row.isCollected ? 'SUDAH AMBIL' : 'BELUM AMBIL',
          row.collectedAt ? formatDate(row.collectedAt) : ''
        ]);
        excelRow.height = Math.max(24, 15 * Math.max(1, row.sacrificers.length));
        excelRow.getCell(4).alignment = { vertical: 'top', wrapText: true };
        excelRow.getCell(6).numFmt = '@';
        excelRow.getCell(7).numFmt = '"Rp" #,##0';
        excelRow.eachCell((cell) => {
          cell.border = {
            top: { style: 'hair' }, left: { style: 'hair' },
            bottom: { style: 'hair' }, right: { style: 'hair' }
          };
          cell.alignment = { ...cell.alignment, vertical: 'top', wrapText: true };
        });
      });

      sheet.columns = [
        { width: 12 }, { width: 12 }, { width: 24 }, { width: 34 }, { width: 28 },
        { width: 18 }, { width: 16 }, { width: 18 }, { width: 18 }, { width: 20 }
      ];
      sheet.autoFilter = { from: 'A5', to: `J${Math.max(5, 4 + rows.length)}` };
      sheet.views = [{ state: 'frozen', ySplit: 5 }];

      const totalFee = rows.reduce((total, row) => total + (row.slaughterFee || 0), 0);
      const totalRow = sheet.addRow([
        'TOTAL',
        '',
        `${rows.length} kartu`,
        '',
        '',
        '',
        totalFee,
        '',
        `${rows.filter((row) => row.isCollected).length} sudah ambil`,
        `${rows.filter((row) => row.registrationId && !row.isCollected).length} belum ambil`
      ]);
      totalRow.font = { bold: true };
      totalRow.getCell(7).numFmt = '"Rp" #,##0';
      totalRow.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAF6ED' } };
      });

      sheet.headerFooter.oddHeader = `&B${title}`;
      sheet.headerFooter.oddFooter = 'Halaman &P dari &N';

      response.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      response.setHeader(
        'Content-Disposition',
        'attachment; filename="laporan-qurban.xlsx"'
      );
      await workbook.xlsx.write(response);
      response.end();
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { createReportsRouter };
