(function(){
var mb=document.querySelector('.menu-btn'),nav=document.getElementById('nav');
if(mb){mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'✕':'☰';});}
document.querySelectorAll('form.enquiry').forEach(function(f){
 f.addEventListener('submit',function(e){
  e.preventDefault();var msg=f.querySelector('[data-msg]'),btn=f.querySelector('button[type=submit]');
  if(!f.name.value.trim()||!f.phone.value.trim()){msg.textContent='Please enter your name and phone number.';msg.className='form-msg err';return;}
  var data={};new FormData(f).forEach(function(v,k){data[k]=v;});
  btn.disabled=true;msg.textContent='Sending...';msg.className='form-msg';
  fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)})
  .then(function(r){return r.json();}).then(function(j){
    if(j.success){msg.textContent=window.__OK;msg.className='form-msg ok';f.reset();}else{throw new Error(j.message);}
  }).catch(function(){msg.textContent='Could not send. Please call or WhatsApp us.';msg.className='form-msg err';}).then(function(){btn.disabled=false;});
 });
});
document.querySelectorAll('[data-est]').forEach(function(box){
 var m=box.querySelector('[data-m]'),km=box.querySelector('[data-km]'),d=box.querySelector('[data-days]'),out=box.querySelector('[data-out]');
 function calc(){var p=m.value.split('|'),r=window.__RATES[p[0]][+p[1]],days=Math.max(1,+d.value||1),k=Math.max(+km.value||0,r.minKm*days);
  var t=k*r.perKm+r.driverAllowance*days;out.textContent='Approx. '+window.__CUR+t.toLocaleString('en-IN')+' for '+k+' km, '+days+' day(s)';}
 [m,km,d].forEach(function(el){el.addEventListener('input',calc);});calc();
});
})();