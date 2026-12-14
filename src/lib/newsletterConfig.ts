// Newsletter signups are saved to a Google Sheet through a small Apps Script
// web app attached to it (see scripts/newsletter-sheet.gs for the script and
// setup steps). The web app URL is public by design, so it lives here rather
// than in an env var.
//
// While sheetEndpoint is empty the forms show a "not connected yet" message.
export const newsletterConfig = {
  // Apps Script "Web app" URL, ending in /exec. Signups land in the
  // "Subscribers" tab of the "Bitshala Newsletter Subscribers" Google Sheet.
  sheetEndpoint:
    "https://script.google.com/macros/s/AKfycbz78kHlUbvq-Al7CL63pcxexn-GhLVCpU62SOb3uY83hZZTD86rsCMMe0b5oPSN60nt7Q/exec",
};
