var KEY='tousi124card';
var sample={name:'Alex Carter',role:'Frontend Developer',org:'Sample Studio',phone:'+91 90000 00000',email:'alex@example.com',web:'example.com',city:'Bengaluru, India',note:'Available for freelance web projects.'};
var data;try{data=JSON.parse(localStorage.getItem(KEY))||JSON.parse(JSON.stringify(sample))}catch(e){data=JSON.parse(JSON.stringify(sample))}
var FIELDS=['name','role','org','phone','email','web','city','note'];
function $(id){return document.getElementById(id)}
function esc(s){return String(s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function initials(n){return n.trim().split(/\s+/).slice(0,2).map(function(w){return w[0]||''}).join('').toUpperCase()||'?'}
/* decorative pattern seeded from contact text — honestly labelled, NOT a real QR code */
function drawPattern(){
 var seed=data.name+data.email+data.phone,h=0,i;
 for(i=0;i<seed.length;i++)h=(h*31+seed.charCodeAt(i))>>>0;
 function rnd(){h=(h*1103515245+12345)>>>0;return h/4294967296}
 var cells='';
 for(var y=0;y<10;y++)for(var x=0;x<10;x++){if(rnd()>0.52)cells+='<rect x="'+(x*10)+'" y="'+(y*10)+'" width="10" height="10" fill="#222"/>'}
 function finder(x,y){return '<rect x="'+x+'" y="'+y+'" width="30" height="30" fill="#fff"/><rect x="'+x+'" y="'+y+'" width="30" height="30" fill="none" stroke="#222" stroke-width="6"/><rect x="'+(x+10)+'" y="'+(y+10)+'" width="10" height="10" fill="#222"/>'}
 $('qrSvg').innerHTML='<rect width="100" height="100" fill="#fff"/>'+cells+finder(0,0)+finder(70,0)+finder(0,70);
}
function render(){
 FIELDS.forEach(function(f){if(document.activeElement!==$(f))$(f).value=data[f]||''});
 $('vName').textContent=data.name||'Your Name';$('vRole').textContent=data.role;$('vOrg').textContent=data.org;
 $('avatar').textContent=initials(data.name||'');
 var lines=[];
 if(data.phone)lines.push('Phone: '+esc(data.phone));
 if(data.email)lines.push('Email: '+esc(data.email));
 if(data.web)lines.push('Web: '+esc(data.web));
 if(data.city)lines.push('City: '+esc(data.city));
 $('vContact').innerHTML=lines.join('<br>')||'Add contact details.';
 $('vNote').textContent=data.note;drawPattern();
}
function validate(){
 if(!data.name.trim())return 'Name is required.';
 if(data.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))return 'Email looks invalid.';
 if(data.phone&&data.phone.replace(/[^0-9]/g,'').length<7)return 'Phone number looks too short.';
 return '';
}
FIELDS.forEach(function(f){$(f).addEventListener('input',function(){
 data[f]=$(f).value;localStorage.setItem(KEY,JSON.stringify(data));render();
 var e=validate();$('msg').textContent=e;$('msg').className='msg'+(e?' err':'');
})});
function flip(){$('card3d').classList.toggle('flipped')}
$('scene').onclick=flip;$('flipBtn').onclick=flip;
function vcard(){
 var parts=data.name.trim().split(/\s+/),last=parts.length>1?parts.pop():'',first=parts.join(' ');
 function v(s){return String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n')}
 return ['BEGIN:VCARD','VERSION:3.0','N:'+v(last)+';'+v(first)+';;;','FN:'+v(data.name),
 data.org?'ORG:'+v(data.org):'',data.role?'TITLE:'+v(data.role):'',
 data.phone?'TEL;TYPE=CELL:'+v(data.phone):'',data.email?'EMAIL:'+v(data.email):'',
 data.web?'URL:'+v(/^https?:\/\//.test(data.web)?data.web:'https://'+data.web):'',
 data.city?'ADR:;;'+v(data.city)+';;;;':'',data.note?'NOTE:'+v(data.note):'','END:VCARD'].filter(Boolean).join('\r\n');
}
$('vcfBtn').onclick=function(){
 var e=validate();if(e){$('msg').textContent=e;$('msg').className='msg err';return}
 var blob=new Blob([vcard()],{type:'text/vcard'});
 var a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download=data.name.trim().replace(/\s+/g,'-').toLowerCase()+'.vcf';a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
 $('msg').textContent='vCard downloaded.';$('msg').className='msg';
};
$('copyBtn').onclick=function(){
 var text=[data.name,data.role,data.org,data.phone,data.email,data.web,data.city].filter(Boolean).join('\n');
 if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(text).then(function(){$('msg').textContent='Contact copied.';$('msg').className='msg'},
   function(){$('msg').textContent='Copy failed in this browser.';$('msg').className='msg err'});
 else{$('msg').textContent='Clipboard not available here.';$('msg').className='msg err'}
};
$('printBtn').onclick=function(){window.print()};
$('resetBtn').onclick=function(){if(confirm('Reset to sample card?')){data=JSON.parse(JSON.stringify(sample));localStorage.setItem(KEY,JSON.stringify(data));FIELDS.forEach(function(f){$(f).value=data[f]});render()}};
FIELDS.forEach(function(f){$(f).value=data[f]||''});render();
