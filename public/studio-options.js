// Editorial format and platform options, shared between browser and API.
export const formats={
 auto:{label:'Auto — from your request',platforms:['auto']},
 whatsapp:{label:'WhatsApp message',platforms:['whatsapp','whatsapp-channel']},
 email:{label:'Email',platforms:['email']},
 caption:{label:'Social media caption',platforms:['instagram','facebook','linkedin','x','whatsapp-channel','youtube']},
 reel:{label:'Reel / video script',platforms:['instagram','facebook','youtube','linkedin']},
 carousel:{label:'Carousel copy + visual brief',platforms:['instagram','linkedin','facebook']},
 poster:{label:'Poster copy + visual brief',platforms:['instagram','facebook','linkedin','whatsapp','whatsapp-channel','print']},
 newsletter:{label:'Newsletter',platforms:['email','whatsapp-channel','linkedin','website']},
 calling:{label:'Calling script',platforms:['phone']},
 website:{label:'Website copy',platforms:['website']},
 scheme:{label:'Scheme explainer',platforms:['whatsapp','email','instagram','facebook','linkedin','youtube','website','print']},
 service:{label:'Investor service message',platforms:['whatsapp','email','sms','phone']}
};
export const platforms={
 auto:{label:'Auto-detect',medium:'unknown'},
 instagram:{label:'Instagram',medium:'social'},facebook:{label:'Facebook',medium:'social'},linkedin:{label:'LinkedIn',medium:'social'},x:{label:'X (Twitter)',medium:'social'},youtube:{label:'YouTube',medium:'video'},whatsapp:{label:'WhatsApp chat / broadcast',medium:'whatsapp'},'whatsapp-channel':{label:'WhatsApp Channel',medium:'whatsapp'},email:{label:'Email',medium:'email'},sms:{label:'SMS',medium:'sms'},phone:{label:'Phone call',medium:'call'},website:{label:'Website',medium:'website'},print:{label:'Print / physical material',medium:'print'}
};
const details={
 auto:{auto:['Infer from request']},
 whatsapp:{whatsapp:['Personal message','Broadcast message','Follow-up message','Event invitation'],'whatsapp-channel':['Short channel update','Educational channel post','Announcement']},
 email:{email:['Formal email','Investor update','Follow-up email','Marketing email']},
 caption:{instagram:['Feed caption','Reel caption','Story text'],facebook:['Page post','Reel caption','Event post'],linkedin:['Professional post','Educational post','Company announcement'],x:['Single short post','Thread'],'whatsapp-channel':['Short channel caption','Channel announcement'],youtube:['Shorts description','Video description','Community post']},
 reel:{instagram:['15-second reel','30-second reel','60-second reel'],facebook:['Short reel','60-second reel'],youtube:['YouTube Short','Long-form video script'],linkedin:['Short professional video','Educational video']},
 carousel:{instagram:['5-slide carousel','7-slide carousel','10-slide carousel'],linkedin:['Document carousel','Educational slide sequence'],facebook:['Multi-image post','Educational carousel']},
 poster:{instagram:['4:5 feed poster','1:1 square post','9:16 story'],facebook:['Feed poster','Event creative'],linkedin:['Professional feed graphic','Announcement graphic'],whatsapp:['Shareable square poster','Portrait poster'],'whatsapp-channel':['Channel poster','Infographic'],print:['Flyer','Brochure panel','Poster']},
 newsletter:{email:['Weekly digest','Monthly investor update'],'whatsapp-channel':['Weekly digest','Short update'],linkedin:['Newsletter article','Weekly digest'],website:['Blog newsletter','Market update']},
 calling:{phone:['First enquiry call','Follow-up call','Service call','Review invitation']},
 website:{website:['Landing page','About / service page','Educational article','CTA copy']},
 scheme:{whatsapp:['Short scheme explainer','Client discussion note'],email:['Detailed explainer','Scheme update'],instagram:['Caption explainer','Carousel copy'],facebook:['Educational post','Scheme explainer'],linkedin:['Professional explainer','Educational post'],youtube:['Short script','Video explainer'],website:['Scheme information page','Educational article'],print:['Factsheet-style summary','Brochure copy']},
 service:{whatsapp:['SIP reminder','KYC follow-up','Service acknowledgement','Grievance response'],email:['Service email','KYC follow-up','Grievance acknowledgement'],sms:['Short reminder','Service acknowledgement'],phone:['Service follow-up','Grievance call']}
};
export function platformOptions(format){return Object.hasOwn(formats,format)?formats[format].platforms.map(id=>[id,platforms[id].label]):[];}
export function detailOptions(format,platform){return Object.hasOwn(details,format)&&Object.hasOwn(details[format],platform)?details[format][platform]:[];}
export function validSelection(format,platform,detail){return platformOptions(format).some(([id])=>id===platform)&&detailOptions(format,platform).includes(detail);}
export function studioContext({format,platform,purpose,scheme,audience}){
 const medium=Object.hasOwn(platforms,platform)?platforms[platform].medium:'unknown';
 // Purpose and medium are separate. Educational social content is not automatically an advertisement.
 return {channel:purpose==='promotion'?'advertisement':purpose==='education'?'education':purpose==='service'?'service':purpose==='individual'?'individual':'unknown',scheme:format==='scheme'?'yes':scheme,medium,audience};
}
