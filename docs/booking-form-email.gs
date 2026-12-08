/**
 * Mythic Counseling of Florida — emails each Book Now interest form to the practice.
 *
 * Runs as a Google Apps Script web app on the practice's Google Workspace
 * account, so the message is sent by Gmail and never passes through another
 * company. Setup: docs/2-booking-and-forms.md, "Email the Book Now form".
 */

// Where the forms go.
var TO = 'evan@mythic-counseling.com';
// The address they come from. It must be a "Send mail as" address of the
// Google account that deploys this script (Gmail → Settings → Accounts).
// If it isn't, the form is still sent, from that account's own address.
var FROM = 'contact@mythic-counseling.com';

// Form fields, in the order they appear in the email.
var FIELDS = [
  ['first_name', 'First name'],
  ['last_name', 'Last name'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['preferred_contact', 'Preferred contact'],
  ['service', 'Interested in'],
  ['message', 'Message'],
  ['source', 'How they heard about me'],
  ['newsletter_opt_in', 'Newsletter and email updates'],
  ['sms_opt_in', 'Marketing text messages']
];

function doPost(e) {
  var p = (e && e.parameter) || {};
  // The hidden "website" field is only ever filled in by spam robots.
  if (p.website) return reply('Thank you.');
  if (!p.first_name || (!p.email && !p.phone)) return reply('Please give your name and a phone number or email address.');

  var lines = FIELDS
    .filter(function (f) { return p[f[0]]; })
    .map(function (f) { return f[1] + ': ' + String(p[f[0]]).slice(0, 5000); });
  lines.push('Sent from the website on ' + Utilities.formatDate(new Date(), 'America/New_York', 'EEEE, MMMM d, yyyy, h:mm a'));

  var name = (oneLine(p.first_name) + ' ' + oneLine(p.last_name)).trim();
  var options = { name: 'Mythic Counseling website', from: FROM };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email || '')) options.replyTo = oneLine(p.email);
  var subject = 'Interest form: ' + name;
  var body = lines.join('\n\n');

  try {
    GmailApp.sendEmail(TO, subject, body, options);
  } catch (err) {
    delete options.from;
    GmailApp.sendEmail(TO, subject, body, options);
  }
  return reply('Thank you! Your form has been sent. You can close this tab.');
}

// Visiting the web app's address in a browser shows that it's running.
function doGet() {
  return reply('The Mythic Counseling interest form is connected.');
}

// Run this once from the editor (Run ▶) to grant permission and send a test email.
function sendTest() {
  doPost({ parameter: { first_name: 'Test', last_name: 'Form', email: TO, preferred_contact: 'Email', message: 'A test from the Apps Script editor.' } });
}

function oneLine(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').slice(0, 200);
}

function reply(text) {
  return ContentService.createTextOutput(text);
}
