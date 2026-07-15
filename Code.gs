/**
 * SOIRÉE Château — Google Sheets lead collector.
 * 1) Создайте Google Sheet.
 * 2) Расширения → Apps Script → вставьте этот файл.
 * 3) Project Settings → Script Properties → ADMIN_KEY = ваш сложный секрет.
 * 4) Deploy → New deployment → Web app → Execute as me → Anyone.
 * 5) Вставьте URL deployment в config.js.
 */
const SHEET_NAME = 'Leads';
const HEADERS = ['created_at','name','contact','city','format','wish','consent','utm_source','utm_medium','utm_campaign','utm_content','utm_term','page_url'];

function sheet_(){
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if(!sh) sh = ss.insertSheet(SHEET_NAME);
  if(sh.getLastRow() === 0) sh.appendRow(HEADERS);
  return sh;
}

function doPost(e){
  try{
    const payload = JSON.parse(e.postData.contents || '{}');
    const row = HEADERS.map(h => payload[h] || '');
    sheet_().appendRow(row);
    return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
  }catch(err){
    return ContentService.createTextOutput(JSON.stringify({ok:false,error:String(err)})).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e){
  const action = (e.parameter.action || '').toLowerCase();
  const key = e.parameter.key || '';
  const expected = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  if(action !== 'export') return ContentService.createTextOutput('SOIRÉE lead endpoint is active.');
  if(!expected || key !== expected) return ContentService.createTextOutput('Unauthorized');

  const data = sheet_().getDataRange().getDisplayValues();
  const csv = data.map(row => row.map(v => '"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\n');
  return ContentService.createTextOutput('\uFEFF'+csv).setMimeType(ContentService.MimeType.CSV).downloadAsFile('soiree_leads.csv');
}
