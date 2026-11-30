/**
 * Google Apps Script Backend untuk Private Digital Wedding Invitation
 * Terhubung langsung dengan Google Spreadsheet (Tabs: Guests, RSVP, Guestbook, Gifts)
 *
 * Cara Setup Singkat:
 * 1. Buka Google Spreadsheet baru -> Extensions -> Apps Script
 * 2. Tempel seluruh isi file ini ke Code.gs dan simpan
 * 3. Jalankan fungsi `setupSheets()` satu kali untuk membuat semua tab & kolom otomatis
 * 4. (Opsional Midtrans) Project Settings -> Script Properties -> tambahkan:
 *    - MIDTRANS_SERVER_KEY = SB-Mid-server-xxxx (atau Mid-server-xxxx)
 *    - MIDTRANS_IS_PRODUCTION = false (atau true)
 * 5. Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone
 * 6. Salin Web App URL ke environment variable VITE_APPS_SCRIPT_API_URL
 */

var SHEET_NAMES = {
  GUESTS: 'Guests',
  RSVP: 'RSVP',
  GUESTBOOK: 'Guestbook',
  GIFTS: 'Gifts',
};

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  ensureSheetWithHeaders_(ss, SHEET_NAMES.GUESTS, [
    'token',
    'guestName',
    'salutation',
    'quota',
    'checkedIn',
    'checkedInAt',
    'tableName',
    'qrPayload',
  ], [
    [
      'INV-2026-ARIF',
      'Arif Pratama & Pasangan',
      'Bapak/Ibu/Saudara/i',
      2,
      false,
      '',
      'Table Gardenia 04',
      'WEDDING-CHECKIN:AS2026:INV-2026-ARIF',
    ],
    [
      'INV-2026-NADIA',
      'Nadia Kusumawati',
      'Ibu',
      1,
      false,
      '',
      'Table Orchid 02',
      'WEDDING-CHECKIN:AS2026:INV-2026-NADIA',
    ],
  ]);

  ensureSheetWithHeaders_(ss, SHEET_NAMES.RSVP, [
    'id',
    'guestToken',
    'guestName',
    'attendance',
    'guestCount',
    'message',
    'submittedAt',
  ]);

  ensureSheetWithHeaders_(ss, SHEET_NAMES.GUESTBOOK, [
    'id',
    'guestName',
    'message',
    'status',
    'createdAt',
  ], [
    [
      'gb-seed-1',
      'Raka Mahendra & Keluarga',
      'Selamat menempuh hidup baru, Aditya dan Sarah. Semoga menjadi keluarga yang selalu dipenuhi kebahagiaan dan keberkahan.',
      'approved',
      new Date().toISOString(),
    ],
  ]);

  ensureSheetWithHeaders_(ss, SHEET_NAMES.GIFTS, [
    'orderId',
    'transactionId',
    'guestToken',
    'senderName',
    'isAnonymous',
    'amount',
    'message',
    'status',
    'paymentMethod',
    'snapToken',
    'checkoutUrl',
    'createdAt',
    'updatedAt',
  ]);
}

function ensureSheetWithHeaders_(ss, name, headers, seedRows) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
    if (seedRows && seedRows.length > 0) {
      seedRows.forEach(function (row) {
        sheet.appendRow(row);
      });
    }
  }
  return sheet;
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = params.action || '';

    switch (action) {
      case 'getInvitation':
      case 'getInvitationStatus':
        return jsonOk_(handleGetInvitation_(params));

      case 'getRsvp':
        return jsonOk_(handleGetRsvp_(params.token));

      case 'getGuestbook':
        return jsonOk_(handleGetGuestbook_(params.page, params.pageSize));

      case 'checkPaymentStatus':
        return jsonOk_(handleCheckPaymentStatus_(params.orderId));

      default:
        return jsonError_('Action tidak dikenali: ' + action);
    }
  } catch (err) {
    return jsonError_(err && err.message ? err.message : 'Terjadi kesalahan pada server.');
  }
}

function doPost(e) {
  try {
    var rawBody = (e && e.postData && e.postData.contents) || '{}';
    var body = JSON.parse(rawBody);

    // Midtrans HTTP Notification Webhook detection
    if (body.order_id && body.transaction_status) {
      return jsonOk_(handleMidtransWebhook_(body));
    }

    var action = body.action || '';
    switch (action) {
      case 'submitRsvp':
        return jsonOk_(handleSubmitRsvp_(body));

      case 'submitGuestbook':
        return jsonOk_(handleSubmitGuestbook_(body));

      case 'createGiftPayment':
        return jsonOk_(handleCreateGiftPayment_(body));

      case 'checkInGuest':
        return jsonOk_(handleCheckInGuest_(body));

      default:
        return jsonError_('Action POST tidak dikenali: ' + action);
    }
  } catch (err) {
    return jsonError_(err && err.message ? err.message : 'Gagal memproses permintaan.');
  }
}

/* ==================== INVITATION & CHECK-IN ==================== */

function handleGetInvitation_(params) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAMES.GUESTS);
  var token = String(params.token || '').trim();
  var toName = String(params.to || '').trim();

  if (sheet && sheet.getLastRow() > 1) {
    var rows = sheetToObjects_(sheet);
    var matched = null;

    if (token) {
      matched = rows.find(function (r) {
        return String(r.token).trim().toLowerCase() === token.toLowerCase();
      });
    }

    if (!matched && toName) {
      matched = rows.find(function (r) {
        return String(r.guestName).trim().toLowerCase() === toName.toLowerCase();
      });
    }

    if (matched) {
      return {
        token: String(matched.token),
        guestName: String(matched.guestName),
        salutation: String(matched.salutation || 'Bapak/Ibu/Saudara/i'),
        quota: Number(matched.quota) || 2,
        checkedIn: matched.checkedIn === true || String(matched.checkedIn).toLowerCase() === 'true',
        checkedInAt: matched.checkedInAt ? String(matched.checkedInAt) : undefined,
        tableName: matched.tableName ? String(matched.tableName) : undefined,
        qrPayload: String(matched.qrPayload || 'WEDDING-CHECKIN:AS2026:' + matched.token),
        hasPersonalizedGuest: true,
      };
    }
  }

  if (toName) {
    var dynamicToken = token || 'INV-' + toName.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    return {
      token: dynamicToken,
      guestName: toName,
      salutation: 'Bapak/Ibu/Saudara/i',
      quota: 2,
      checkedIn: false,
      tableName: 'Meja Undangan Khusus',
      qrPayload: 'WEDDING-CHECKIN:AS2026:' + dynamicToken,
      hasPersonalizedGuest: true,
    };
  }

  var fallbackToken = token || 'INV-2026-PRIVATE';
  return {
    token: fallbackToken,
    guestName: 'Tamu Undangan Terhormat',
    salutation: 'Bapak/Ibu/Saudara/i',
    quota: 2,
    checkedIn: false,
    tableName: 'Guest Conservatory',
    qrPayload: 'WEDDING-CHECKIN:AS2026:' + fallbackToken,
    hasPersonalizedGuest: false,
  };
}

function handleCheckInGuest_(body) {
  var token = String(body.token || '').trim();
  if (!token) throw new Error('Token undangan wajib diisi.');

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAMES.GUESTS);
  if (!sheet) throw new Error('Sheet Guests tidak ditemukan.');

  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var tokenIdx = headers.indexOf('token');
  var checkedInIdx = headers.indexOf('checkedIn');
  var checkedInAtIdx = headers.indexOf('checkedInAt');

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][tokenIdx]).trim().toLowerCase() === token.toLowerCase()) {
      var now = new Date().toISOString();
      sheet.getRange(i + 1, checkedInIdx + 1).setValue(true);
      sheet.getRange(i + 1, checkedInAtIdx + 1).setValue(now);
      return handleGetInvitation_({ token: token });
    }
  }

  throw new Error('Data tamu dengan token tersebut tidak ditemukan.');
}

/* ==================== RSVP ==================== */

function handleGetRsvp_(token) {
  if (!token) return null;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAMES.RSVP);
  if (!sheet || sheet.getLastRow() < 2) return null;

  var rows = sheetToObjects_(sheet);
  var found = rows.find(function (r) {
    return String(r.guestToken).trim().toLowerCase() === String(token).trim().toLowerCase();
  });

  if (!found) return null;
  return {
    id: String(found.id),
    guestToken: String(found.guestToken),
    guestName: String(found.guestName),
    attendance: String(found.attendance),
    guestCount: Number(found.guestCount) || 0,
    message: String(found.message || ''),
    submittedAt: String(found.submittedAt),
  };
}

function handleSubmitRsvp_(body) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.RSVP, [
    'id',
    'guestToken',
    'guestName',
    'attendance',
    'guestCount',
    'message',
    'submittedAt',
  ]);

  var guestToken = String(body.guestToken || 'INV-2026-PRIVATE').trim();
  var guestName = String(body.guestName || '').trim();
  var attendance = String(body.attendance || 'attending');
  var guestCount = attendance === 'not_attending' ? 0 : Number(body.guestCount) || 1;
  var message = String(body.message || '').trim();
  var now = new Date().toISOString();

  if (!guestName) {
    throw new Error('Nama tamu wajib diisi.');
  }

  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var tokenCol = headers.indexOf('guestToken');

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][tokenCol]).trim().toLowerCase() === guestToken.toLowerCase()) {
      var existingId = String(data[i][headers.indexOf('id')]);
      sheet.getRange(i + 1, 1, 1, 7).setValues([[
        existingId,
        guestToken,
        guestName,
        attendance,
        guestCount,
        message,
        now,
      ]]);
      return {
        id: existingId,
        guestToken: guestToken,
        guestName: guestName,
        attendance: attendance,
        guestCount: guestCount,
        message: message,
        submittedAt: now,
      };
    }
  }

  var newId = 'RSVP-' + Utilities.getUuid().slice(0, 8).toUpperCase();
  sheet.appendRow([newId, guestToken, guestName, attendance, guestCount, message, now]);

  return {
    id: newId,
    guestToken: guestToken,
    guestName: guestName,
    attendance: attendance,
    guestCount: guestCount,
    message: message,
    submittedAt: now,
  };
}

/* ==================== GUESTBOOK ==================== */

function handleGetGuestbook_(pageParam, pageSizeParam) {
  var page = Math.max(1, Number(pageParam) || 1);
  var pageSize = Math.max(1, Number(pageSizeParam) || 4);

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAMES.GUESTBOOK);
  if (!sheet || sheet.getLastRow() < 2) {
    return { items: [], total: 0, hasMore: false };
  }

  var rows = sheetToObjects_(sheet)
    .filter(function (r) {
      return String(r.status || 'approved').toLowerCase() === 'approved';
    })
    .reverse();

  var sliceEnd = page * pageSize;
  return {
    items: rows.slice(0, sliceEnd).map(function (r) {
      return {
        id: String(r.id),
        guestName: String(r.guestName),
        message: String(r.message),
        createdAt: String(r.createdAt),
        status: 'approved',
      };
    }),
    total: rows.length,
    hasMore: sliceEnd < rows.length,
  };
}

function handleSubmitGuestbook_(body) {
  var guestName = String(body.guestName || '').trim();
  var message = String(body.message || '').trim();
  if (guestName.length < 2) throw new Error('Nama pengirim ucapan wajib diisi.');
  if (message.length < 5) throw new Error('Ucapan minimal 5 karakter.');

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.GUESTBOOK, [
    'id',
    'guestName',
    'message',
    'status',
    'createdAt',
  ]);

  var id = 'gb-' + Date.now();
  var createdAt = new Date().toISOString();
  var status = 'approved'; // Ubah ke 'pending' jika ingin moderasi manual di spreadsheet

  sheet.appendRow([id, guestName, message, status, createdAt]);

  return {
    id: id,
    guestName: guestName,
    message: message,
    createdAt: createdAt,
    status: status,
  };
}

/* ==================== WEDDING GIFT & MIDTRANS ==================== */

function handleCreateGiftPayment_(body) {
  var amount = Number(body.amount) || 0;
  var isAnonymous = Boolean(body.isAnonymous);
  var senderName = isAnonymous ? 'Hamba Allah (Anonim)' : String(body.senderName || '').trim();
  var message = String(body.message || '').trim();
  var guestToken = String(body.guestToken || '').trim();

  if (!isAnonymous && senderName.length < 2) {
    throw new Error('Nama pengirim wajib diisi.');
  }
  if (amount < 10000) {
    throw new Error('Minimal nominal tanda kasih adalah Rp10.000.');
  }

  var orderId = 'GIFT-AS26-' + Utilities.getUuid().slice(0, 6).toUpperCase();
  var now = new Date().toISOString();

  var props = PropertiesService.getScriptProperties();
  var serverKey = props.getProperty('MIDTRANS_SERVER_KEY');
  var isProd = props.getProperty('MIDTRANS_IS_PRODUCTION') === 'true';

  var snapToken = '';
  var checkoutUrl = '';

  if (serverKey) {
    var snapEndpoint = isProd
      ? 'https://app.midtrans.com/snap/v1/transactions'
      : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

    var snapPayload = {
      transaction_details: {
        order_id: orderId,
        gross_amount: amount,
      },
      customer_details: {
        first_name: senderName,
      },
      item_details: [
        {
          id: 'WEDDING-GIFT',
          price: amount,
          quantity: 1,
          name: 'Digital Wedding Gift — Aditya & Sarah',
        },
      ],
    };

    var response = UrlFetchApp.fetch(snapEndpoint, {
      method: 'post',
      contentType: 'application/json',
      headers: {
        Authorization: 'Basic ' + Utilities.base64Encode(serverKey + ':'),
      },
      payload: JSON.stringify(snapPayload),
      muteHttpExceptions: true,
    });

    var snapResult = JSON.parse(response.getContentText());
    if (response.getResponseCode() >= 400 || !snapResult.redirect_url) {
      throw new Error(snapResult.error_messages ? snapResult.error_messages.join(', ') : 'Gagal membuat transaksi Midtrans.');
    }
    snapToken = snapResult.token || '';
    checkoutUrl = snapResult.redirect_url;
  } else {
    throw new Error('MIDTRANS_SERVER_KEY belum diatur pada Script Properties Apps Script.');
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ensureSheetWithHeaders_(ss, SHEET_NAMES.GIFTS, [
    'orderId',
    'transactionId',
    'guestToken',
    'senderName',
    'isAnonymous',
    'amount',
    'message',
    'status',
    'paymentMethod',
    'snapToken',
    'checkoutUrl',
    'createdAt',
    'updatedAt',
  ]);

  sheet.appendRow([
    orderId,
    '',
    guestToken,
    senderName,
    isAnonymous,
    amount,
    message,
    'pending',
    'Midtrans Snap',
    snapToken,
    checkoutUrl,
    now,
    now,
  ]);

  return {
    orderId: orderId,
    snapToken: snapToken,
    checkoutUrl: checkoutUrl,
    amount: amount,
    senderName: senderName,
    isAnonymous: isAnonymous,
    message: message,
    status: 'pending',
    createdAt: now,
  };
}

function handleCheckPaymentStatus_(orderId) {
  if (!orderId) throw new Error('Nomor order wajib diisi.');

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAMES.GIFTS);
  if (!sheet || sheet.getLastRow() < 2) {
    throw new Error('Data transaksi tidak ditemukan.');
  }

  var rows = sheetToObjects_(sheet);
  var foundIdx = -1;
  var found = null;

  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].orderId).trim() === String(orderId).trim()) {
      found = rows[i];
      foundIdx = i + 2; // 1-based row index (header at row 1)
      break;
    }
  }

  if (!found) {
    throw new Error('Transaksi tidak ditemukan.');
  }

  var props = PropertiesService.getScriptProperties();
  var serverKey = props.getProperty('MIDTRANS_SERVER_KEY');
  var isProd = props.getProperty('MIDTRANS_IS_PRODUCTION') === 'true';

  if (serverKey) {
    var statusUrl =
      (isProd ? 'https://api.midtrans.com/v2/' : 'https://api.sandbox.midtrans.com/v2/') +
      encodeURIComponent(orderId) +
      '/status';

    var res = UrlFetchApp.fetch(statusUrl, {
      method: 'get',
      headers: {
        Authorization: 'Basic ' + Utilities.base64Encode(serverKey + ':'),
      },
      muteHttpExceptions: true,
    });

    if (res.getResponseCode() === 200) {
      var midtransData = JSON.parse(res.getContentText());
      var mappedStatus = mapMidtransStatus_(midtransData.transaction_status, midtransData.fraud_status);
      var updatedAt = new Date().toISOString();

      var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      sheet.getRange(foundIdx, headers.indexOf('status') + 1).setValue(mappedStatus);
      sheet.getRange(foundIdx, headers.indexOf('transactionId') + 1).setValue(midtransData.transaction_id || found.transactionId || '');
      sheet.getRange(foundIdx, headers.indexOf('paymentMethod') + 1).setValue(midtransData.payment_type || found.paymentMethod || '');
      sheet.getRange(foundIdx, headers.indexOf('updatedAt') + 1).setValue(updatedAt);

      found.status = mappedStatus;
      found.transactionId = midtransData.transaction_id || found.transactionId;
      found.paymentMethod = midtransData.payment_type || found.paymentMethod;
      found.updatedAt = updatedAt;
    }
  }

  return {
    orderId: String(found.orderId),
    transactionId: found.transactionId ? String(found.transactionId) : undefined,
    senderName: String(found.senderName),
    isAnonymous: found.isAnonymous === true || String(found.isAnonymous).toLowerCase() === 'true',
    amount: Number(found.amount),
    message: String(found.message || ''),
    status: String(found.status),
    createdAt: String(found.createdAt),
    updatedAt: String(found.updatedAt),
    paymentMethod: found.paymentMethod ? String(found.paymentMethod) : undefined,
  };
}

function handleMidtransWebhook_(notification) {
  var orderId = String(notification.order_id || '');
  var mappedStatus = mapMidtransStatus_(notification.transaction_status, notification.fraud_status);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAMES.GIFTS);
  if (!sheet || sheet.getLastRow() < 2) return { updated: false };

  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var orderCol = headers.indexOf('orderId');

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][orderCol]) === orderId) {
      sheet.getRange(i + 1, headers.indexOf('status') + 1).setValue(mappedStatus);
      sheet.getRange(i + 1, headers.indexOf('transactionId') + 1).setValue(notification.transaction_id || '');
      sheet.getRange(i + 1, headers.indexOf('paymentMethod') + 1).setValue(notification.payment_type || '');
      sheet.getRange(i + 1, headers.indexOf('updatedAt') + 1).setValue(new Date().toISOString());
      return { updated: true, orderId: orderId, status: mappedStatus };
    }
  }

  return { updated: false };
}

function mapMidtransStatus_(trxStatus, fraudStatus) {
  if (trxStatus === 'capture') {
    return fraudStatus === 'accept' ? 'success' : 'pending';
  }
  if (trxStatus === 'settlement') return 'success';
  if (trxStatus === 'pending') return 'pending';
  if (trxStatus === 'expire') return 'expired';
  if (trxStatus === 'cancel') return 'cancelled';
  if (trxStatus === 'deny' || trxStatus === 'failure') return 'failed';
  return 'pending';
}

/* ==================== HELPERS ==================== */

function sheetToObjects_(sheet) {
  var data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  var headers = data[0];
  var results = [];

  for (var i = 1; i < data.length; i++) {
    var rowObj = {};
    for (var j = 0; j < headers.length; j++) {
      rowObj[headers[j]] = data[i][j];
    }
    results.push(rowObj);
  }
  return results;
}

function jsonOk_(data) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, data: data }))
    .setMimeType(ContentService.MimeType.JSON);
}

function jsonError_(message) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: false, message: message }))
    .setMimeType(ContentService.MimeType.JSON);
}
