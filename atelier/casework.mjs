// The link still opens the original capture if a native dialog is unavailable.
const imageLink=document.querySelector('.study-image');
if(imageLink&&'HTMLDialogElement' in window&&HTMLDialogElement.prototype.showModal){
 const viewer=document.createElement('dialog');
 viewer.id='case-view';viewer.setAttribute('aria-labelledby','view-label');
 viewer.innerHTML='<div class="case-view-head"><span id="view-label"></span><button type="button" aria-pressed="false" aria-controls="case-picture">Zoom in</button><button type="button" aria-label="Close capture">Close</button></div><div class="case-view-media" id="case-picture" tabindex="0"><img alt=""></div>';
 const [zoom,close]=viewer.querySelectorAll('button'),box=viewer.querySelector('.case-view-media'),photo=box.querySelector('img');
 const source=imageLink.querySelector('img');
 photo.alt=source.alt;
 viewer.querySelector('#view-label').textContent=imageLink.nextElementSibling.textContent;
 imageLink.setAttribute('aria-haspopup','dialog');imageLink.setAttribute('aria-controls',viewer.id);
 document.body.append(viewer);
 function magnify(wide){
  const fitted=photo.getBoundingClientRect().width;
  box.classList.toggle('enlarged',wide);
  zoom.setAttribute('aria-pressed',String(wide));
  zoom.textContent=wide?'Fit image':'Zoom in';
  if(wide){
   photo.style.width=Math.max(photo.naturalWidth,fitted*1.65)+'px';
   box.scrollLeft=(box.scrollWidth-box.clientWidth)*.5;
   box.focus({preventScroll:true})
  }else{
   photo.style.removeProperty('width');
   box.scrollTop=box.scrollLeft=0
  }
 }
 imageLink.addEventListener('click',event=>{
  if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
  event.preventDefault();
  photo.src=imageLink.href;
  viewer.showModal();close.focus({preventScroll:true});
 });
 zoom.onclick=()=>magnify(!box.classList.contains('enlarged'));
 close.onclick=()=>viewer.close();
 viewer.addEventListener('click',event=>{
  if(event.target===viewer||event.target===box)viewer.close();
 });
 viewer.addEventListener('close',()=>{
  magnify(false);imageLink.focus({preventScroll:true})
 })
}

// Decorative captures below the introduction can be much larger than the
// opening image. Keep the original framing and defer decoding on slow phones.
const images = document.querySelectorAll('img[data-near]');
function reveal(image) {
 if (image.hasAttribute('src')) return;
 image.src = image.dataset.near;
}
if (images.length && 'IntersectionObserver' in window) {
 const incoming=new IntersectionObserver(entries=>{
  for (const entry of entries) if(entry.isIntersecting){
   reveal(entry.target);
   incoming.unobserve(entry.target);
  }
 },{rootMargin:document.querySelector('.atlas-phone')?'80px 0px':'240px 0px'});
 for(const image of images)incoming.observe(image);
} else images.forEach(reveal);

const phone=document.querySelector('.atlas-phone');
if(phone){
 const crop=phone.querySelector('.phone-window'), options=phone.querySelector('.phone-views');
 const labels={
  map:'The currency map and country selection on a phone',
  plot:'The colour-coded chart compares six currencies over one month',
  rates:'Six quotes with daily changes in the mobile currency atlas'
 };
 options.hidden=false;
 for(const button of options.querySelectorAll('button')){
  button.setAttribute('aria-controls',crop.id);
  button.onclick=()=>{
   const view=button.dataset.view;
   crop.dataset.view=view;
   const photo=crop.querySelector('img');
   reveal(photo);
   photo.alt=labels[view];
   for(const choice of options.querySelectorAll('button'))choice.setAttribute('aria-pressed',String(choice===button));
  };
 }
}
