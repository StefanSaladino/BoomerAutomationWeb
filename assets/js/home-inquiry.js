(()=>{'use strict';
 const form=document.getElementById('home-contact-form');if(!form)return;
 const sent=document.getElementById('home-inquiry-sent'),status=document.getElementById('home-form-status'),submit=form.querySelector('[type=submit]'),label=submit.textContent;
 form.addEventListener('submit',async e=>{e.preventDefault();if(submit.disabled||!form.reportValidity())return;
  submit.disabled=true;submit.textContent='Sending';status.textContent='';
  try{await window.sendInquiry(form);form.hidden=true;sent.hidden=false;sent.querySelector('h3').focus();form.reset()}
  catch{status.textContent='Your message didn’t send. Please try again, or call 249-406-5820.'}
  finally{submit.disabled=false;submit.textContent=label}
 });
})();
