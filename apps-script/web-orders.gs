/**
 * Saubhya web orders: Google Apps Script web app that receives an order from the kurti-page order form
 * (components/OrderForm.tsx) and appends one row to the "Web orders" tab of the Saubhya price-list sheet.
 *
 * It only ever touches the "Web orders" tab (created on the first order if missing). It never reads or writes
 * Sheet1, the day tabs, the price list or the hidden "Order template". The team copies a checked order from
 * "Web orders" to the day tab by hand (or with saubhya-data/order-sheet.py) as they do for DM orders.
 *
 * Not deployed. Setup, done once by Rohan (about 5 minutes):
 *
 *   1. Open the price-list Google Sheet (the one with Sheet1, id 1EKj2DHdbEpY2I3nx0ofSJH3udlZA-QQ6UrwmpUKSJNU),
 *      Extensions > Apps Script. This makes the script bound to that sheet, so no sheet id is needed here.
 *   2. Replace the default Code.gs with this whole file. Save. Check the sheet's File > Settings > Time zone is
 *      (GMT+05:45) Kathmandu, so "Received (NPT)" shows Nepal time.
 *   3. Optional test before going live: Run > `testAppend` once (it asks for permission to edit the sheet the
 *      first time). It adds one row marked TEST to "Web orders"; delete that row afterwards.
 *   4. Deploy > New deployment > type "Web app".
 *        Description: Saubhya web orders
 *        Execute as: Me
 *        Who has access: Anyone            (the site's visitors are not signed in to Google)
 *      Deploy, authorise, copy the Web app URL (https://script.google.com/macros/s/.../exec).
 *   5. Give the site that URL at build time: NEXT_PUBLIC_ORDER_ENDPOINT=<the /exec URL>
 *        - local build: add it to .env.local (or .env) in saubhya-site, then `npm run build`
 *        - Cloudflare Pages builds: Settings > Environment variables > Production, then redeploy
 *      The URL is public anyway (it is in the page's JavaScript), so it is not a secret.
 *   6. Rebuild and deploy the site. Place one order on a kurti page, check the row, delete it.
 *
 * Changing this code later: Deploy > Manage deployments > edit (pencil) > Version: New version. That keeps the
 * same /exec URL. "New deployment" makes a new URL, and the site would need rebuilding with it.
 *
 * Optional: a notification. Set NOTIFY_EMAIL below to get an email per order (uses the owner's Gmail quota,
 * 100/day on a free account). Left empty = no email.
 */

var TAB = 'Web orders';
var NOTIFY_EMAIL = '';
// The first 7 columns follow Sheet1 / the day tabs (# · Name · Number · From · Location · Kurti · size · COD) so a
// row can be pasted straight across; COD stays blank for the team. The rest are the web form's extra details.
var HEADER = ['#', 'Name', 'Number', 'From', 'Location', 'Kurti · size', 'COD',
  'Received (NPT)', 'Set', 'Size', 'Bust', 'District', 'Note', 'Page', 'Status'];

var DISTRICTS = ['Kathmandu', 'Lalitpur', 'Bhaktapur'];
// keep in step with OUTSIDE_PLACES in data/order.ts
var OUTSIDE_PLACES = ['banepa', 'dhulikhel', 'panauti', 'panchkhal', 'nala', 'kavre', 'kavrepalanchok', 'mahankal',
  'konjyosom', 'nuwakot', 'bidur', 'trishuli', 'dhading', 'sindhupalchok', 'makwanpur', 'hetauda', 'chitwan',
  'bharatpur', 'narayangarh', 'pokhara', 'butwal', 'bhairahawa', 'biratnagar', 'birgunj', 'dharan', 'itahari',
  'janakpur', 'nepalgunj', 'dhangadhi', 'damak', 'birtamod'];

function doGet() {
  return json_({ ok: true, service: 'saubhya web orders' });
}

function doPost(e) {
  var o;
  try {
    o = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'bad_json' });
  }
  // honeypot: people never see the "website" field, bots fill it. Pretend it worked.
  if (o.website) return json_({ ok: true });

  var clean = {
    name: str_(o.name, 80), phone: String(o.phone || '').replace(/\D/g, '').slice(-10),
    district: str_(o.district, 20), area: str_(o.area, 160), kurti: str_(o.kurti, 120),
    kurtiName: str_(o.kurtiName, 60), set: str_(o.set, 30), size: str_(o.size, 4), bust: str_(o.bust, 5),
    note: str_(o.note, 300), page: str_(o.page, 200)
  };
  if (!clean.name || !clean.area || !clean.kurti) return json_({ ok: false, error: 'missing_fields' });
  if (!/^9[78]\d{8}$/.test(clean.phone)) return json_({ ok: false, error: 'bad_phone' });
  if (DISTRICTS.indexOf(clean.district) < 0 || outside_(clean.area)) return json_({ ok: false, error: 'outside_valley' });
  if (clean.page && clean.page.indexOf('https://saubhya.com/') !== 0) return json_({ ok: false, error: 'bad_page' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = tab_();
    var last = sh.getLastRow();
    // same number + same kurti in the last 30 minutes = a double tap or a retry after a slow network: don't add it twice
    if (last > 1) {
      var from = Math.max(2, last - 50);
      var rows = sh.getRange(from, 1, last - from + 1, 8).getValues();
      var cutoff = Date.now() - 30 * 60 * 1000;
      for (var i = 0; i < rows.length; i++) {
        var t = rows[i][7] instanceof Date ? rows[i][7].getTime() : 0;
        if (String(rows[i][2]) === clean.phone && rows[i][5] === clean.kurti && t > cutoff) {
          return json_({ ok: true, duplicate: true });
        }
      }
    }
    var n = last > 1 ? (Number(sh.getRange(last, 1).getValue()) || last - 1) + 1 : 1;
    sh.appendRow([n, clean.name, "'" + clean.phone, 'Website', clean.area + ', ' + clean.district, clean.kurti, '',
      new Date(), clean.set, clean.size, clean.bust, clean.district, clean.note, clean.page, 'New']);
  } finally {
    lock.releaseLock();
  }

  if (NOTIFY_EMAIL) {
    try {
      MailApp.sendEmail(NOTIFY_EMAIL, 'Saubhya web order: ' + clean.kurti,
        [clean.name, clean.phone, clean.area + ', ' + clean.district, clean.kurti, clean.note].join('\n'));
    } catch (err) { /* the row is saved; a failed email must not fail the order */ }
  }
  return json_({ ok: true });
}

function tab_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB, ss.getSheets().length);
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADER.length).setFontWeight('bold');
    sh.getRange('H:H').setNumberFormat('d mmm yyyy, h:mm am/pm');
  }
  return sh;
}

function outside_(area) {
  var words = String(area).toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/);
  return OUTSIDE_PLACES.some(function (p) { return words.indexOf(p) >= 0; });
}

function str_(v, max) {
  // strip a leading = + - @ so a typed value can never run as a sheet formula
  return String(v == null ? '' : v).trim().replace(/^[=+\-@]+/, '').slice(0, max);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Run by hand from the editor (step 3 of the setup). Adds one TEST row; delete it afterwards.
function testAppend() {
  var res = doPost({ postData: { contents: JSON.stringify({
    name: 'TEST order (delete me)', phone: '9800000000', district: 'Lalitpur', area: 'Jhamsikhel',
    kurti: 'Red Bell + plazo · 40', kurtiName: 'Red Bell', set: 'Kurti + Plazo', size: '40',
    page: 'https://saubhya.com/kurti/red-bell'
  }) } });
  Logger.log(res.getContent());
}
