/* Sends a form to Netlify Forms without leaving the page. Both forms arrive in the "contact" inbox. */
window.sendInquiry=async form=>{
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),20000);
 try{
  const res=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(form)).toString(),signal:stop.signal});
  if(!res.ok)throw Error('Not accepted: '+res.status);
 }finally{clearTimeout(timer)}
};
