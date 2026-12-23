/**
 * R A R Properties: website enquiries -> Google Sheet + email.
 *
 * Paste this into the sheet's Extensions > Apps Script editor and deploy it as a web app
 * (docs/enquiries-setup.md has every step). The website's server (src/lib/enquiries.ts) posts each
 * enquiry and visit request here; this script
 *   1. checks the shared secret,
 *   2. adds a row to the "Enquiries" tab (created with its headings on first use),
 *   3. emails the team, with Reply-To set to the visitor so a reply goes straight to them.
 *
 * Script properties (Project Settings > Script properties):
 *   SECRET      the same long random string as ENQUIRY_WEBHOOK_SECRET on the website's server
 *   NOTIFY_TO   who is emailed: one address or several, comma separated
 *
 * Every value is written as text: anything that starts with = + - or @ is prefixed with an
 * apostrophe, so nothing a visitor types can run as a spreadsheet formula.
 */

var SHEET_NAME = "Enquiries";
var TIME_ZONE = "Asia/Dubai";
var HEADERS = ["Received (Dubai)", "Type", "Name", "Email", "Phone", "I want to", "Regarding", "Message", "Visit date", "Visit time", "Page", "Status", "Notes"];

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    var props = PropertiesService.getScriptProperties();
    var secret = props.getProperty("SECRET");
    if (!secret || body.secret !== secret) return reply_({ ok: false, error: "unauthorised" });

    var r = body.record || {};
    if (!r.name || !r.email || (r.kind !== "enquiry" && r.kind !== "visit")) return reply_({ ok: false, error: "incomplete" });

    appendRow_(r);
    notify_(r, props.getProperty("NOTIFY_TO"));
    return reply_({ ok: true });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: "script error" });
  }
}

/** Opening the web-app URL in a browser shows this, so a deployment can be checked by eye. */
function doGet() {
  return ContentService.createTextOutput("R A R Properties enquiry script is running.");
}

function appendRow_(r) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var book = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME, 0);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }
    var received = r.receivedAt ? new Date(r.receivedAt) : new Date();
    sheet.appendRow([
      Utilities.formatDate(received, TIME_ZONE, "yyyy-MM-dd HH:mm"),
      r.kind === "visit" ? "Visit request" : "Enquiry",
      cell_(r.name),
      cell_(r.email),
      cell_(r.phone),
      cell_(r.interest),
      cell_(r.subject),
      cell_(r.message),
      cell_(r.visitDate),
      cell_(r.visitTime ? r.visitTime + (r.timezone ? " " + r.timezone : "") : ""),
      cell_(r.page),
      "New",
      "",
    ]);
  } finally {
    lock.releaseLock();
  }
}

/** A value as plain text that the sheet will not treat as a formula. */
function cell_(value) {
  var s = value == null ? "" : String(value);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function notify_(r, to) {
  if (!to) return;
  var visit = r.kind === "visit";
  var subject = (visit ? "Visit request: " : "New enquiry: ") + oneLine_(r.name) + (r.subject ? " - " + oneLine_(r.subject) : "");
  var lines = [
    visit ? "A visit was requested on the website." : "A new enquiry came in from the website.",
    "",
    "Name: " + r.name,
    "Email: " + r.email,
    "Phone: " + (r.phone || "-"),
  ];
  if (r.interest) lines.push("I want to: " + r.interest);
  if (r.subject) lines.push("Regarding: " + r.subject);
  if (visit) lines.push("Visit: " + r.visitDate + " at " + r.visitTime + (r.timezone ? " " + r.timezone : ""));
  if (r.message) lines.push("", "Message:", r.message);
  lines.push("", "Sent from: " + (r.page || "/"), "Reply to this email to answer " + oneLine_(r.name) + " directly.");
  lines.push("All enquiries: " + SpreadsheetApp.getActiveSpreadsheet().getUrl());

  MailApp.sendEmail({
    to: to,
    subject: subject.slice(0, 200),
    body: lines.join("\n"),
    replyTo: r.email,
    name: "R A R Properties website",
  });
}

function oneLine_(s) {
  return String(s || "").replace(/[\r\n]+/g, " ").trim();
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Run this once from the editor (select it, press Run) before deploying: Google then asks for the
 * permissions the script needs (this sheet, sending email). It also sends a test row and email.
 */
function testSetup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty("SECRET")) throw new Error("Add the SECRET script property first.");
  if (!props.getProperty("NOTIFY_TO")) throw new Error("Add the NOTIFY_TO script property first.");
  var record = {
    kind: "enquiry",
    name: "Test from the script editor",
    email: Session.getActiveUser().getEmail() || "test@example.com",
    phone: "",
    interest: "Buy",
    message: "If you can read this row and this email, the set-up works. Delete the row.",
    subject: "Set-up test",
    page: "/",
    receivedAt: new Date().toISOString(),
  };
  appendRow_(record);
  notify_(record, props.getProperty("NOTIFY_TO"));
}
