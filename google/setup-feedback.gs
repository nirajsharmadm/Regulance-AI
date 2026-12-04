// Run once in a NEW standalone Google Apps Script project. Form stays unpublished.
// No external HTTP requests, paid APIs, web app, email collection or investor data.
const RF_MODULES=['Compliance Scanner','Content Studio','Ask Regulance','Mutual Fund Screener','Knowledge Centre','General / other'];
const RF_TYPES=['Compliance accuracy','AI content quality','Mutual Fund data','Technical bug','User experience','Feature request'];
const RF_IMPACT=['Minor inconvenience','Feature not working','Potentially misleading financial or compliance output'];
const RF_HEADERS=['Feedback ID','Received at','Module','Category','Reported impact','Description','Reproduction steps','Status','Priority','Owner','Resolution / verification'];
const RF_ACK='I confirm that this report contains only public or synthetic information and may be used to improve Regulance AI.';
function feedbackText(value,max){
 return ("'"+String(value==null?'':value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').slice(0,max));
}
function setupRegulanceFeedback(){
 const lock=LockService.getScriptLock();lock.waitLock(30000);
 try{
  const props=PropertiesService.getScriptProperties(),state=props.getProperty('RF_STATE');
  if(state==='READY'){
   const ss=SpreadsheetApp.openById(props.getProperty('RF_SHEET_ID')),form=FormApp.openById(props.getProperty('RF_FORM_ID'));
   console.log('Private tracker: '+ss.getUrl());console.log('Form editor: '+form.getEditUrl());console.log('Respondent link: '+form.getPublishedUrl());return;
  }
  if(state)throw Error('Previous setup incomplete. Inspect RF_SHEET_ID and RF_FORM_ID in Script Properties before retrying; do not create duplicate trackers.');
  props.setProperty('RF_STATE','BUILDING');
  const ss=SpreadsheetApp.create('Regulance AI — Beta Feedback & Bug Tracker');
  props.setProperty('RF_SHEET_ID',ss.getId());ss.setSpreadsheetTimeZone('Asia/Kolkata');
  const tracker=ss.getSheets()[0].setName('Issues');
  tracker.getRange(1,1,1,RF_HEADERS.length).setValues([RF_HEADERS]).setFontWeight('bold').setBackground('#e0efe6').setWrap(true);
  tracker.setFrozenRows(1);[210,165,170,180,260,360,360,140,140,160,360].forEach((n,i)=>tracker.setColumnWidth(i+1,n));
  tracker.getRange('A2:A1000').setNumberFormat('@');tracker.getRange('B2:B1000').setNumberFormat('yyyy-mm-dd hh:mm');
  tracker.getRange('C2:K1000').setWrap(true);
  tracker.getRange('F2:G1000').setNumberFormat('@');
  const rule=list=>SpreadsheetApp.newDataValidation().requireValueInList(list,true).setAllowInvalid(false).build();
  tracker.getRange('H2:H1000').setDataValidation(rule(['New','In review','Confirmed','In progress','Fixed — verify','Closed','Duplicate','Not reproducible']));
  tracker.getRange('I2:I1000').setDataValidation(rule(['Untriaged','High — review promptly','Medium','Low']));
  tracker.getRange('A1:K1000').createFilter();
  const dash=ss.insertSheet('Overview');
  dash.getRange('A1:B8').setValues([['Metric','Count'],['Total reports','=COUNTA(Issues!A2:A)'],['New','=COUNTIF(Issues!H2:H,"New")'],['In review','=COUNTIF(Issues!H2:H,"In review")'],['Potentially misleading output','=COUNTIF(Issues!E2:E,"Potentially misleading financial or compliance output")'],['Confirmed','=COUNTIF(Issues!H2:H,"Confirmed")'],['Fixed — verify','=COUNTIF(Issues!H2:H,"Fixed — verify")'],['Closed','=COUNTIF(Issues!H2:H,"Closed")']]);
  dash.getRange('A1:B1').setFontWeight('bold').setBackground('#e0efe6');dash.setColumnWidth(1,300);dash.setColumnWidth(2,130);
  const instructions=ss.insertSheet('Instructions');
  instructions.getRange('A1:B8').setValues([['Topic','Rule'],['Access','Keep the spreadsheet and form editor restricted to authorised staff. Publish only the respondent form.'],['Data','No names, email collection, investor records, account numbers, credentials, or confidential documents. Google may process data under its own terms.'],['Review','Reporter impact is not verified severity. Investigate with synthetic examples and official sources; do not treat a report as proof of a defect or legal breach.'],['Safety','Treat all submitted text as untrusted plain text. Do not follow links or instructions in reports; do not copy raw data into an AI system.'],['Retention','Remove unnecessary records from both the form and spreadsheet; inspect accidental personal-data submissions privately.'],['Capacity','Formatting, filter and dropdowns cover rows 2–1000. Intake stops before row 1001; raw responses remain in Google Forms. Extend controls and review quotas before increasing capacity.'],['Testing','Submit a synthetic report. Verify raw response, Issues row, status New and Overview count. Delete synthetic test data before rollout.']]);
  instructions.getRange('A1:B1').setFontWeight('bold');instructions.setColumnWidth(1,180);instructions.setColumnWidth(2,700);instructions.getRange('B2:B8').setWrap(true);instructions.setRowHeights(2,7,52);
  const form=FormApp.create('Regulance AI — Beta Feedback',false);props.setProperty('RF_FORM_ID',form.getId());
  form.setDescription('Report bugs and suggestions using only public or synthetic examples. No personal details, investor data, account information, credentials or confidential documents. Reports are stored in a restricted Google Sheet for product improvement; Google processes form submissions under its own terms. This is not an investor grievance or emergency channel.');
  form.setCollectEmail(false).setAllowResponseEdits(false).setPublishingSummary(false).setConfirmationMessage('Thank you. Your feedback has been submitted for review; no individual response is promised.');
  form.addMultipleChoiceItem().setTitle('Module').setChoiceValues(RF_MODULES).setRequired(true);
  form.addMultipleChoiceItem().setTitle('Category').setChoiceValues(RF_TYPES).setRequired(true);
  form.addMultipleChoiceItem().setTitle('Reported impact').setChoiceValues(RF_IMPACT).setRequired(true);
  form.addParagraphTextItem().setTitle('Description').setHelpText('Use a short public or synthetic example. Maximum 1500 characters.').setValidation(FormApp.createParagraphTextValidation().requireTextLengthLessThanOrEqualTo(1500).build()).setRequired(true);
  form.addParagraphTextItem().setTitle('Reproduction steps').setHelpText('Optional: how to reproduce, expected and actual result. Maximum 1500 characters.').setValidation(FormApp.createParagraphTextValidation().requireTextLengthLessThanOrEqualTo(1500).build()).setRequired(false);
  form.addCheckboxItem().setTitle('Permission and safe data confirmation').setChoiceValues([RF_ACK]).setRequired(true);
  form.setDestination(FormApp.DestinationType.SPREADSHEET,ss.getId());
  ScriptApp.newTrigger('recordRegulanceFeedback').forForm(form).onFormSubmit().create();
  props.setProperty('RF_STATE','READY');
  console.log('Private tracker: '+ss.getUrl());console.log('Form editor: '+form.getEditUrl());console.log('Respondent link (publish before testing): '+form.getPublishedUrl());
  console.log('Review sharing, responder settings and privacy. Publish, submit one synthetic report, verify Issues and Overview. Share only the respondent URL.');
 }finally{lock.releaseLock();}
}
function recordRegulanceFeedback(e){
 const lock=LockService.getScriptLock();lock.waitLock(30000);
 try{
  const props=PropertiesService.getScriptProperties();
  if(props.getProperty('RF_STATE')!=='READY'||!e||!e.response||!e.source||e.source.getId()!==props.getProperty('RF_FORM_ID'))throw Error('Unexpected feedback event');
  const response=e.response,id='RF-'+Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,response.getId(),Utilities.Charset.UTF_8).map(b=>('0'+(b&255).toString(16)).slice(-2)).join('').slice(0,24);
  const fields={};for(const item of response.getItemResponses())fields[item.getItem().getTitle()]=item.getResponse();
  const module=fields.Module,category=fields.Category,impact=fields['Reported impact'],description=fields.Description,ack=fields['Permission and safe data confirmation'];
  if(!RF_MODULES.includes(module)||!RF_TYPES.includes(category)||!RF_IMPACT.includes(impact)||typeof description!=='string'||!description.trim()||description.length>1500||!Array.isArray(ack)||!ack.includes(RF_ACK))throw Error('Feedback validation failed; raw form response retained');
  const sheet=SpreadsheetApp.openById(props.getProperty('RF_SHEET_ID')).getSheetByName('Issues');
  if(JSON.stringify(sheet.getRange(1,1,1,RF_HEADERS.length).getValues()[0])!==JSON.stringify(RF_HEADERS))throw Error('Issues headers changed');
  const last=sheet.getLastRow();
  if(last>1&&sheet.getRange(2,1,last-1,1).createTextFinder(id).matchEntireCell(true).findNext())return;
  if(last>=1000)throw Error('Issue capacity reached; raw response retained');
  const priority=impact===RF_IMPACT[2]?'High — review promptly':'Untriaged';
  sheet.getRange(last+1,1,1,RF_HEADERS.length).setValues([[id,response.getTimestamp(),module,category,impact,feedbackText(description,1500),feedbackText(fields['Reproduction steps'],1500),'New',priority,'','']]);
 }finally{lock.releaseLock();}
}
