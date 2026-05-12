const SPREADSHEET_ID = 'ISI_DENGAN_SPREADSHEET_ID_ANDA';
const SHEET_NAME = 'contacts';
const HEADERS = ['id', 'nama', 'email', 'no_hp', 'alamat', 'created_at', 'updated_at'];

function doGet(e) {
  return handleRequest(e);
}

function doPost(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  const lock = LockService.getScriptLock();

  try {
    lock.waitLock(10000);
    const request = parseRequest(e);
    const action = request.action;

    if (!action) {
      return jsonResponse(false, 'Parameter action wajib diisi.', null, 400);
    }

    const sheet = getSheet();

    switch (action) {
      case 'create':
        return jsonResponse(true, 'Data berhasil ditambahkan.', createData(sheet, request.data));
      case 'read':
        return jsonResponse(true, 'Data berhasil dibaca.', readData(sheet));
      case 'update':
        return jsonResponse(true, 'Data berhasil diperbarui.', updateData(sheet, request.id, request.data));
      case 'delete':
        return jsonResponse(true, 'Data berhasil dihapus.', deleteData(sheet, request.id));
      default:
        return jsonResponse(false, `Action tidak dikenal: ${action}`, null, 400);
    }
  } catch (error) {
    return jsonResponse(false, error.message, null, 500);
  } finally {
    lock.releaseLock();
  }
}

function parseRequest(e) {
  if (e && e.postData && e.postData.contents) {
    return JSON.parse(e.postData.contents);
  }

  return (e && e.parameter) || {};
}

function getSheet() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  ensureHeader(sheet);
  return sheet;
}

function ensureHeader(sheet) {
  const firstRow = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  const hasValidHeader = HEADERS.every((header, index) => firstRow[index] === header);

  if (!hasValidHeader) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  }
}

function readData(sheet) {
  const lastRow = sheet.getLastRow();

  if (lastRow < 2) {
    return [];
  }

  const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();

  return values
    .filter((row) => row[0])
    .map(rowToObject)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

function createData(sheet, data) {
  validatePayload(data);

  const now = new Date().toISOString();
  const record = {
    id: Utilities.getUuid(),
    nama: sanitize(data.nama),
    email: sanitize(data.email),
    no_hp: sanitize(data.no_hp),
    alamat: sanitize(data.alamat),
    created_at: now,
    updated_at: now,
  };

  sheet.appendRow(objectToRow(record));
  return record;
}

function updateData(sheet, id, data) {
  if (!id) {
    throw new Error('ID wajib diisi untuk update.');
  }
  validatePayload(data);

  const rowNumber = findRowById(sheet, id);
  if (rowNumber === -1) {
    throw new Error(`Data dengan ID ${id} tidak ditemukan.`);
  }

  const existing = rowToObject(sheet.getRange(rowNumber, 1, 1, HEADERS.length).getValues()[0]);
  const updated = {
    ...existing,
    nama: sanitize(data.nama),
    email: sanitize(data.email),
    no_hp: sanitize(data.no_hp),
    alamat: sanitize(data.alamat),
    updated_at: new Date().toISOString(),
  };

  sheet.getRange(rowNumber, 1, 1, HEADERS.length).setValues([objectToRow(updated)]);
  return updated;
}

function deleteData(sheet, id) {
  if (!id) {
    throw new Error('ID wajib diisi untuk delete.');
  }

  const rowNumber = findRowById(sheet, id);
  if (rowNumber === -1) {
    throw new Error(`Data dengan ID ${id} tidak ditemukan.`);
  }

  const deleted = rowToObject(sheet.getRange(rowNumber, 1, 1, HEADERS.length).getValues()[0]);
  sheet.deleteRow(rowNumber);
  return deleted;
}

function findRowById(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return -1;
  }

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  const index = ids.findIndex((row) => row[0] === id);

  return index === -1 ? -1 : index + 2;
}

function validatePayload(data) {
  if (!data) {
    throw new Error('Payload data wajib diisi.');
  }

  ['nama', 'email', 'no_hp', 'alamat'].forEach((field) => {
    if (!String(data[field] || '').trim()) {
      throw new Error(`Field ${field} wajib diisi.`);
    }
  });
}

function sanitize(value) {
  return String(value || '').trim();
}

function rowToObject(row) {
  return HEADERS.reduce((record, header, index) => {
    const value = row[index];
    record[header] = value instanceof Date ? value.toISOString() : value;
    return record;
  }, {});
}

function objectToRow(record) {
  return HEADERS.map((header) => record[header] || '');
}

function jsonResponse(success, message, data, statusCode) {
  const payload = {
    success,
    message,
    data,
    statusCode: statusCode || (success ? 200 : 400),
  };

  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
