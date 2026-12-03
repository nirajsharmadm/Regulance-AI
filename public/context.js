export const channels=['social','advertisement','education','service','individual','unknown'];
export const media=['unknown','whatsapp','email','sms','social','video','print','website','call','document'];
export const audiences=['unknown','public','existing','prospect','internal'];
export function normalizeContext(c={}){
 c=c||{};return {channel:channels.includes(c.channel)?c.channel:'unknown',scheme:['yes','no','unknown'].includes(c.scheme)?c.scheme:'unknown',medium:media.includes(c.medium)?c.medium:'unknown',audience:audiences.includes(c.audience)?c.audience:'unknown',stage:['draft','final'].includes(c.stage)?c.stage:'unknown'};
}
export function isPublicPromotion(c){return c.channel==='advertisement'||(c.channel==='social'&&c.audience!=='existing'&&c.audience!=='internal');}
