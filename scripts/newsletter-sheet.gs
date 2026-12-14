/**
 * Bitshala newsletter signups -> Google Sheet.
 *
 * The website's newsletter forms POST { email, page } here. Each new email
 * becomes a row (Timestamp, Email, Page) in the "Subscribers" tab of the
 * spreadsheet this script is attached to. Repeat emails are ignored.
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

function doPost(e) {
  const params = (e && e.parameter) || {};
  const email = String(params.email || "").trim().toLowerCase();
  const page = cleanPage(params.page);

  if (!isValidEmail(email)) return json({ ok: false, error: "invalid_email" });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Email", "Page"]);
      sheet.setFrozenRows(1);
    }

    const rows = sheet.getLastRow() - 1;
    const existing = rows > 0
      ? sheet.getRange(2, 2, rows, 1).getValues().map((r) => String(r[0]).toLowerCase())
      : [];
    if (existing.indexOf(email) === -1) {
      sheet.appendRow([new Date(), email, page]);
    }
  } finally {
    lock.releaseLock();
  }

  return json({ ok: true });
}

function isValidEmail(email) {
  if (!email || email.length > 254) return false;
  // Values starting with these would be read as a formula by Sheets.
  if (/^[=+\-@]/.test(email)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Only a site path like "/blogs" is kept. Anything else (for example a
// value starting with "=") is dropped so Sheets never reads it as a formula.
function cleanPage(value) {
  const page = String(value || "").trim().slice(0, 200);
  return /^\/[A-Za-z0-9\/._~%-]*$/.test(page) ? page : "";
}

function json(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
