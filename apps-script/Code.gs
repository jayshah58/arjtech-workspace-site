const CONFIG = {
  SHEET_NAME: 'Leads',
  NOTIFY_EMAIL: 'workspace@arjtech.ca',
  REPLY_TO_EMAIL: 'workspace@arjtech.ca',
  SENDER_NAME: 'ARJTECH Workspace',
  SITE_URL: 'https://workspace.arjtech.ca'
};

function doGet() {
  return ContentService.createTextOutput('ARJTECH Workspace lead endpoint is active.');
}

function doPost(e) {
  try {
    const p = e.parameter || {};
    if (p.website) return successPage_(); // honeypot: silently accept spam

    const lead = {
      timestamp: new Date(),
      name: clean_(p.name, 120),
      businessName: clean_(p.businessName, 160),
      email: clean_(p.email, 200),
      phone: clean_(p.phone, 80),
      people: clean_(p.people, 50),
      message: clean_(p.message, 5000),
      sourcePage: clean_(p.sourcePage, 300)
    };

    validate_(lead);
    const sheet = getSheet_();
    sheet.appendRow([lead.timestamp, lead.name, lead.businessName, lead.email, lead.phone, lead.people, lead.message, lead.sourcePage, 'New']);

    sendInternalNotification_(lead);
    sendCustomerAcknowledgement_(lead);
    return successPage_();
  } catch (err) {
    console.error(err);
    return errorPage_();
  }
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_NAME);
    sheet.appendRow(['Timestamp','Name','Business Name','Email','Phone','People','Business Description','Source Page','Status']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function validate_(lead) {
  ['name','businessName','email','phone','people','message'].forEach(k => {
    if (!lead[k]) throw new Error('Missing required field: ' + k);
  });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) throw new Error('Invalid email');
}

function sendInternalNotification_(lead) {
  const subject = `NEW WORKSPACE LEAD | ${lead.businessName} | ${lead.people}`;
  const body = `A new inquiry was submitted through the ARJTECH Workspace website.\n\nName: ${lead.name}\nBusiness: ${lead.businessName}\nEmail: ${lead.email}\nPhone: ${lead.phone}\nPeople: ${lead.people}\nSource: ${lead.sourcePage}\n\nAbout the business:\n${lead.message}\n\nStatus: New`;
  MailApp.sendEmail({to: CONFIG.NOTIFY_EMAIL, replyTo: lead.email, name: CONFIG.SENDER_NAME, subject, body});
}

function sendCustomerAcknowledgement_(lead) {
  const subject = "We've received your request | ARJTECH INC.";
  const body = `Hi ${firstName_(lead.name)},\n\nThank you for contacting ARJTECH.\n\nWe have received the information about your business and will get back to you as soon as possible.\n\nWe will start with a short conversation about how your business works and what you are looking to accomplish. You do not need to have the technology figured out before we talk.\n\nARJTECH INC.\nWorkspace Solutions\nStart simple. Stay supported. Grow at your own pace.\n${CONFIG.SITE_URL}`;
  const htmlBody = `<p>Hi ${escapeHtml_(firstName_(lead.name))},</p><p>Thank you for contacting <strong>ARJTECH</strong>.</p><p>We have received the information about your business and will get back to you as soon as possible.</p><p>We will start with a short conversation about how your business works and what you are looking to accomplish. You do not need to have the technology figured out before we talk.</p><p><strong>ARJTECH INC.</strong><br>Workspace Solutions<br><em>Start simple. Stay supported. Grow at your own pace.</em><br>${escapeHtml_(CONFIG.SITE_URL)}</p>`;

  // When workspace@arjtech.ca is configured as a Gmail Send mail as alias,
  // the message can be sent from that alias. Otherwise Apps Script sends from
  // the account executing the web app, with workspace@arjtech.ca as Reply-To.
  const aliases = GmailApp.getAliases();
  const options = {htmlBody, name: CONFIG.SENDER_NAME, replyTo: CONFIG.REPLY_TO_EMAIL};
  if (aliases.indexOf(CONFIG.REPLY_TO_EMAIL) !== -1) options.from = CONFIG.REPLY_TO_EMAIL;
  GmailApp.sendEmail(lead.email, subject, body, options);
}

function clean_(value, maxLen) {
  return String(value || '').trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').slice(0, maxLen);
}
function firstName_(name) { return String(name || '').trim().split(/\s+/)[0] || 'there'; }
function escapeHtml_(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function successPage_() {
  const url = CONFIG.SITE_URL.replace(/\/$/, '') + '/thank-you.html';
  return HtmlService.createHtmlOutput(`<meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${url}"><title>Request received</title><p>Request received. Continuing to ARJTECH...</p><script>window.location.replace(${JSON.stringify(url)});<\/script>`);
}
function errorPage_() {
  return HtmlService.createHtmlOutput('<meta charset="utf-8"><title>Unable to submit</title><h2>Unable to submit the request</h2><p>Please return to the ARJTECH form and try again later.</p>');
}
