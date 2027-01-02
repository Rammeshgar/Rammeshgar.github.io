// Only offer relevant, clearly attributed project notes after a failed reply.
const topics=[
 [/\b(?:startup|boot|fresh install|clean (?:Windows|machine|install)|virtual machine)\b/i,'Seneschal ran on Sadeq’s own machine, but its engine failed to start on a fresh Windows 11 installation. He reproduced the problem there and used that same virtual machine to verify the fix.','/seneschal/#windows-check','Windows test record'],
 [/\bseneschal\b|\bagent board\b|\bprerequisites?\b/i,'Seneschal coordinates AI agents. On its board, a task can wait for its prerequisites, show who owns it and pass its result to a reviewer.','/seneschal/','Seneschal'],
 [/\b(?:fraia|peoples clinic|clinic qa|qa archive)\b/i,'At FRAIA, Sadeq configured client workflows and tested browser and API behaviour. The archived QA case shows how a failed test was recorded and when it triggered an alert.','/qa-suite/','Archived QA work'],
 [/\b(?:monitor(?:ing)?|tests?|testing|playwright|quality|rounding|tolerance|qa)\b/i,'Sadeq designed browser checks for Exchange Universe. One test doubles an amount in euros and checks that the forint result doubles within a rounding tolerance of 0.02 Ft.','/exchange-universe-monitor-case/','Exchange Monitor'],
 [/\b(?:exchange|shiny|currency|atlas|forints?)\b/i,'Sadeq built Exchange Universe in R and Shiny. It lets you compare rates over time, select currencies on a map and export data.','/exchange-universe/','Exchange Universe'],
 [/\b(?:twin|lip.?sync|mouth movements?|three\.js|3d|voice|character)\b/i,'The portfolio twin uses a rigged 3D character and Three.js. It runs in the browser, with optional voice and a separate service for chat.','/digital-twin/','Digital Twin'],
 [/afterlight|wallpaper/i,'Afterlight is Sadeq’s collection of animated desktop scenes for Windows. The canal at moonrise is one of its scenes.','/afterlight-case/','Afterlight'],
 [/\b(?:sadeq|experience|peroptyx|background|work|skills)\b/i,'Sadeq worked on client configuration, browser and API testing and mobile prototyping at FRAIA. At Peroptyx he reviewed map data and local search results.','/#about','Experience']
];
export function attachGuide(frame){
 const doc=frame.contentDocument,log=doc?.querySelector('#ai-chat-log');
 if(!log)return;
 let note;
 function show(error){
  if(!frame.isConnected||note)return;
  const question=Array.from(log.querySelectorAll('.ai-message-user')).at(-1)?.textContent||'';
  const topic=topics.find(([test])=>test.test(question));
  if(!topic)return;
  const [,text,href,title]=topic;
  note=doc.createElement('aside');note.className='ai-message ai-message-bot saved-note';
  note.setAttribute('data-local-note','');note.setAttribute('role','status');
  const label=doc.createElement('strong');label.textContent='Saved portfolio note · no AI';
  const link=doc.createElement('a');link.textContent=title+' ↗';link.href=href;link.target='_blank';link.rel='noopener';link.className='case-source';
  note.append(label,doc.createElement('br'),text,doc.createElement('br'),link);
  log.insertBefore(note,error);
  // A phone can fit the beginning of a note or its retry, rarely both.
  requestAnimationFrame(()=>{
   if(!note?.isConnected)return;
   log.scrollTop+=note.getBoundingClientRect().top-log.getBoundingClientRect().top-10
  })
 }
 const observer=new MutationObserver(changes=>{
  for(const record of changes)for(const item of record.addedNodes){
   if(!item.classList||item.hasAttribute('data-local-note')||item.parentNode!==log)continue;
   if(item.classList.contains('ai-message-error')){
    show(item)
   }else if(item.classList.contains('ai-message-bot')||item.classList.contains('ai-message-user')){
    note?.remove();note=null
   }
  }
 });
 observer.observe(log,{childList:true});
 doc.defaultView.addEventListener('pagehide',()=>observer.disconnect(),{once:true})
}
document.addEventListener('load',event=>{
 if(event.target.matches?.('iframe.studio-assistant-frame')&&event.target.contentWindow.location.origin===location.origin)attachGuide(event.target)
},true);
