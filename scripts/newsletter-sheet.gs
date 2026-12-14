/**
 * Bitshala newsletter signups -> Google Sheet.
 *
 * The website's newsletter forms POST { email, page } here. Each new email
 * becomes a row (Timestamp, Email, Page) in the "Subscribers" tab of the
 * spreadsheet this script is attached to. Repeat emails are ignored.
 *
 * Privacy: the reply is the same whether or not an email is already on the
 * list, and the rate limit is checked before the sheet is read, so this
 * public endpoint can't be used to find out who is subscribed.
 *
 * Deployed as the Apps Script project "Bitshala Newsletter Signups", attached
 * to the "Bitshala Newsletter Subscribers" Google Sheet, as a Web app
 * (Execute as: Me, Who has access: Anyone). Its /exec URL is in
 * src/lib/newsletterConfig.ts.
 *
 * To change it: edit the code in that Apps Script project (Extensions ->
 * Apps Script from the Sheet), keep this file in sync, then
 * Deploy -> Manage deployments -> edit -> Version: New version, so the same
 * /exec URL keeps working.
 */

const SHEET_NAME = "Subscribers";
// Spam guard: at most this many valid requests per window, across all
// visitors, counted before the sheet is read.
const MAX_REQUESTS_PER_WINDOW = 100;
const WINDOW_SECONDS = 600;
// Hard cap on rows, so a flood can't grow the sheet without limit.
const MAX_ROWS = 50000;

function doPost(e) {
  const params = (e && e.parameter) || {};

  // Honeypot: a hidden field people never see. Bots that fill every input
  // get a normal-looking reply and nothing is written.
  if (String(params.website || "").trim()) return json({ ok: true });

  const email = String(params.email || "").trim().toLowerCase();
  const page = cleanPage(params.page);
  if (!isValidEmail(email)) return json({ ok: false, error: "invalid_email" });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json({ ok: false, error: "busy" });
  try {
    if (!takeRequestSlot()) return json({ ok: false, error: "busy" });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Email", "Page"]);
      sheet.setFrozenRows(1);
    }

    const rows = sheet.getLastRow() - 1;
    if (rows >= MAX_ROWS) return json({ ok: false, error: "busy" });

    const existing = rows > 0
      ? sheet
          .getRange(2, 2, rows, 1)
          .getValues()
          .map((r) => String(r[0]).trim().toLowerCase())
      : [];
    if (existing.indexOf(email) === -1) {
      sheet.appendRow([new Date(), email, page]);
    }
  } finally {
    lock.releaseLock();
  }

  return json({ ok: true });
}

// Strict allowlist: plain addresses only (no quotes, spaces or a leading
// symbol), so nothing can be read as a formula in Sheets or in a CSV export.
// Keep in sync with EMAIL_PATTERN in src/scripts/newsletter.ts.
function isValidEmail(email) {
  if (!email || email.length > 254) return false;
  return /^[a-z0-9][a-z0-9._%+-]{0,63}@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(email);
}

// Only a site path like "/blogs" is kept. Anything else (for example a
// value starting with "=") is dropped so Sheets never reads it as a formula.
function cleanPage(value) {
  const page = String(value || "").trim().slice(0, 200);
  return /^\/[A-Za-z0-9\/._~%-]*$/.test(page) ? page : "";
}

// Counts requests in the current time window. Called while holding the lock.
function takeRequestSlot() {
  const cache = CacheService.getScriptCache();
  const key = "writes-" + Math.floor(Date.now() / 1000 / WINDOW_SECONDS);
  const used = Number(cache.get(key) || 0);
  if (used >= MAX_REQUESTS_PER_WINDOW) return false;
  cache.put(key, String(used + 1), WINDOW_SECONDS * 2);
  return true;
}

function json(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
