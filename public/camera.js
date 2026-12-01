export function stopTracks(stream){if(stream)for(const track of stream.getTracks())track.stop();}
export async function frameToFile(video,limit=2097152){
 if(!video.videoWidth||!video.videoHeight)throw Error('Camera is not ready yet.');
 const canvas=document.createElement('canvas');
 const ratio=Math.min(1,2048/Math.max(video.videoWidth,video.videoHeight));
 canvas.width=Math.max(1,Math.round(video.videoWidth*ratio));canvas.height=Math.max(1,Math.round(video.videoHeight*ratio));
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Photo capture unavailable.');
 ctx.drawImage(video,0,0,canvas.width,canvas.height);
 for(const quality of [.92,.82,.7,.55]){
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
  if(blob&&blob.size>0&&blob.size<=limit&&blob.type==='image/jpeg')return new File([blob],'camera-photo.jpg',{type:'image/jpeg'});
 }
 throw Error('Photo exceeds 2 MB. Try a closer, well-lit photo or upload a smaller image.');
}