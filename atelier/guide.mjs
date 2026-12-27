// The studio owns its prompts, network and voice. This preview can show
// a related case note while it waits. Keep that note outside the AI reply.
const topics=[
 [/windows|installation|startup|clean machine/i,'Seneschal ran on Sadeq’s own machine, but its engine failed to start on a fresh Windows 11 installation. He reproduced the problem there and used that same virtual machine to verify the fix.','/seneschal/','Windows test record'],
 [/seneschal|agents?|dependenc/i,'Seneschal coordinates AI agents. On its board, a task can wait for its prerequisites, show who owns it and pass its result to a reviewer.','/seneschal/','Seneschal'],
 [/monitor|test|playwright|quality|\bqa\b/i,'Sadeq designed browser checks for Exchange Universe. One test doubles an amount in euros and checks that the forint result doubles within a rounding tolerance of 0.02 Ft.','/exchange-universe-monitor-case/','Exchange Monitor'],
 [/exchange|shin[y]|currency|atlas|forint/i,'Sadeq built Exchange Universe in R and Shiny. It lets you compare rates over time, select currencies on a map and export data.','/exchange-universe/','Exchange Universe'],
 [/twin|animation|3d|voice|character/i,'The portfolio twin uses a rigged 3D character and Three.js. It runs in the browser, with optional voice and a separate service for chat.','/digital-twin/','Digital Twin'],
 [/afterlight|wallpaper/i,'Afterlight is Sadeq’s collection of animated desktop scenes for Windows. The canal at moonrise is one of its scenes.','/afterlight-case/','Afterlight'],
 [/sadeq|experience|fraia|peroptyx|background|work|skills/i,'Sadeq worked on client configuration, browser and API testing and mobile prototyping at FRAIA. At Peroptyx he reviewed map data and local search results.','/#about','Experience']
];
export function attachGuide(frame){
 const doc=frame.contentDocument,log=doc?.querySelector('#ai-chat-log');
 if(!log)return;
 let timer,note;
 function show(){
  if(!frame.isConnected||note)return;
  const question=Array.from(log.querySelectorAll('.ai-message-user')).at(-1)?.textContent||'';
  const [,text,href,title]=topics.find(([test])=>test.test(question))||[null,'You can browse Sadeq’s projects and contact details while chat is unavailable.','/#work','Portfolio'];
  note=doc.createElement('aside');note.className='ai-message ai-message-bot';
  note.setAttribute('data-local-note','');note.setAttribute('role','status');
  const label=doc.createElement('strong');label.textContent='Saved portfolio note · no AI';
  const link=doc.createElement('a');link.textContent=title+' ↗';link.href=href;link.target='_blank';link.rel='noopener';link.style.cssText='color:inherit;text-decoration:underline';
  note.append(label,doc.createElement('br'),text,doc.createElement('br'),link);
  log.append(note);log.scrollTop=log.scrollHeight
 }
 const observer=new MutationObserver(changes=>{
  for(const record of changes)for(const item of record.addedNodes){
   if(!item.classList||item.hasAttribute('data-local-note'))continue;
   if(item.classList.contains('ai-message-thinking')){
    clearTimeout(timer);note=null;timer=setTimeout(show,6000)
   }else if(item.classList.contains('ai-message-error')){
    clearTimeout(timer);show();
    if(note)log.append(note);
    log.scrollTop=log.scrollHeight
   }else if(item.classList.contains('ai-message-bot')){
    clearTimeout(timer);note?.remove();note=null
   }
  }
 });
 observer.observe(log,{childList:true});
 doc.defaultView.addEventListener('pagehide',()=>{clearTimeout(timer);observer.disconnect()},{once:true})
}
document.addEventListener('load',event=>{
 if(event.target.matches?.('iframe.studio-assistant-frame')&&event.target.contentWindow.location.origin===location.origin)attachGuide(event.target)
},true);
