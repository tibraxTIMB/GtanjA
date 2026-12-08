import logo from './tanja-diploma-logo-221.mjs';
// Completion reflects the actual saved training results, never a preview or free practice.
export function diplomaProgress(store,count,examIndex=count-1){
 const passed=(mode,i)=>{try{const n=Number(store.getItem('gtanja.academy37.'+mode+'.'+i));return Number.isFinite(n)&&n>=1&&n<=3}catch{return false}};
 const completed=Array.from({length:count},(_,i)=>passed('practice',i)||passed('exam',i)).filter(Boolean).length;
 const exam=count>0&&passed('exam',examIndex);
 return {completed,count,exam,eligible:count>0&&completed===count&&exam};
}
export const cleanName=v=>String(v??'').replace(/[\u0000-\u001f\u007f]/g,'').trim().replace(/\s+/g,' ').slice(0,100);
const W=2400,H=1697,ink='#23333b',gold='#ad873e';
export async function drawDiploma(canvas,name,date,count){
 canvas.width=W;canvas.height=H;const g=canvas.getContext('2d');g.fillStyle='#fffdf7';g.fillRect(0,0,W,H);
 const line=(x,y,a,b,color=gold,width=3)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=color;g.lineWidth=width;g.stroke()};
 const t=(str,y,size,style='',color=ink)=>{g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=(style?style+' ':'')+size+'px Georgia, "Times New Roman", serif';g.fillText(str,W/2,y)};
 g.strokeStyle=ink;g.lineWidth=18;g.strokeRect(44,44,W-88,H-88);g.strokeStyle=gold;g.lineWidth=7;g.strokeRect(65,65,W-130,H-130);g.lineWidth=2;g.strokeRect(87,87,W-174,H-174);
 for(const x of [110,W-110])for(const y of [110,H-110]){g.save();g.translate(x,y);g.rotate(x<W/2?(y<H/2?0:Math.PI/2):(y<H/2?-Math.PI/2:Math.PI));g.strokeStyle=gold;g.lineWidth=3;g.beginPath();g.moveTo(0,120);g.quadraticCurveTo(8,8,120,0);g.stroke();for(let i=0;i<4;i++){g.beginPath();g.ellipse(20+i*21,25+i*3,12,5,-.65,0,Math.PI*2);g.fillStyle=gold;g.fill()}g.restore()}
 t('T A N J A   A C A D E M Y',190,43,'bold');t('DIPLOM',350,155,'bold');line(470,450,1930,450,gold,4);
 t('Bestått digital ryggjeopplæring',530,55,'');t('Back That Ass Up',646,91,'bold italic');
 t('Dette diplomet vert tildelt',775,40,'italic');
 const n=cleanName(name)||'Namn på deltakar';let size=114;do{g.font='italic '+size+'px Georgia, "Times New Roman", serif';if(g.measureText(n).width<=1900)break;size-=3}while(size>16);t(n,907,size,'italic');line(410,990,1990,990,gold,2);
 t('for fullført opplæring i presis manøvrering med Tanja,',1067,43);t('og bestått digital sluttprøve.',1125,43);
 const img=new Image();img.src=logo;await img.decode();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const logoW=460,logoH=logoW*img.naturalHeight/img.naturalWidth;g.drawImage(img,(W-logoW)/2,1190,logoW,logoH);
 t('Tanja Academy  ·  '+count+' øvingar og sluttprøve',1465,36,'');t('Utferda '+date,1532,33,'');
 const parts=[['GT','#bc3932'],['anj',ink],['A','#bc3932'],[' 6 – BIR City',ink]];g.font='bold 32px Georgia, serif';const total=parts.reduce((s,p)=>s+g.measureText(p[0]).width,0);let x=(W-total)/2;g.textAlign='left';for(const [p,c] of parts){g.fillStyle=c;g.fillText(p,x,1590);x+=g.measureText(p).width}
}
// A4 landscape, embedded high-resolution JPEG. No external service or PDF library.
export function jpegPdf(jpg,w,h){
 const e=new TextEncoder(),chunks=[],offsets=[0];let length=0;
 const append=v=>{const a=typeof v==='string'?e.encode(v):v;chunks.push(a);length+=a.length};
 append('%PDF-1.4\n');function object(n,body){offsets[n]=length;append(n+' 0 obj\n');append(body);append('\nendobj\n')}
 object(1,'<< /Type /Catalog /Pages 2 0 R >>');object(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
 offsets[4]=length;append('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');append(jpg);append('\nendstream\nendobj\n');
 const paint='q\n841.89 0 0 595.28 0 0 cm\n/Im0 Do\nQ\n';object(5,'<< /Length '+e.encode(paint).length+' >>\nstream\n'+paint+'endstream');const xref=length;append('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)append(String(offsets[i]).padStart(10,'0')+' 00000 n \n');append('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'});
}
export function installDiploma({count,examIndex=()=>count()-1,pause}){
 const $=id=>document.getElementById(id),panel=$('diplomaPanel'),name=$('diplomaName'),canvas=$('diplomaCanvas'),save=$('diplomaSave');let resume=null,serial=0;
 const progress=()=>diplomaProgress(localStorage,count(),examIndex());
 function getDate(){try{const key='gtanja.diploma.issued.'+count();let d=localStorage.getItem(key);if(!d){d=new Date().toISOString();localStorage.setItem(key,d)}return new Date(d).toLocaleDateString('nn-NO')}catch{return new Date().toLocaleDateString('nn-NO')}}
 function refresh(){const p=progress(),label=p.eligible?'Opne diplom':'Diplom · '+p.completed+'/'+p.count+(p.exam?'':' + sluttprøve');for(const id of ['titleDiploma','academyDiploma']){const b=$(id);b.disabled=!p.eligible;b.textContent=label;if(id==='academyDiploma')b.hidden=!p.eligible}return p}
 async function preview(){const version=++serial;save.disabled=true;try{await drawDiploma(canvas,cleanName(name.value),getDate(),count());if(version!==serial)return;save.disabled=!cleanName(name.value)||!progress().eligible;$('diplomaStatus').textContent=save.disabled?'Skriv inn namnet ditt.':'Klart til å lagra.'}catch{$('diplomaStatus').textContent='Fekk ikkje teikna diplomet.'}}
 function open(){if(!refresh().eligible||!panel.hidden)return;resume=pause();panel.hidden=false;try{name.value=localStorage.getItem('gtanja.diploma.name')||''}catch{}preview();name.focus()}
 function close(){panel.hidden=true;serial++;resume?.();resume=null}
 name.addEventListener('input',()=>{try{localStorage.setItem('gtanja.diploma.name',cleanName(name.value))}catch{}preview()});
 $('diplomaClose').onclick=close;for(const id of ['titleDiploma','academyDiploma'])$(id).onclick=open;
 save.onclick=async()=>{if(!progress().eligible||!cleanName(name.value))return;save.disabled=true;try{const final=document.createElement('canvas');await drawDiploma(final,cleanName(name.value),getDate(),count());const jpeg=await new Promise((resolve,reject)=>final.toBlob(b=>b?resolve(b):reject(Error('JPEG')), 'image/jpeg',.96));const blob=jpegPdf(new Uint8Array(await jpeg.arrayBuffer()),final.width,final.height);const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Tanja-Academy-diplom-'+cleanName(name.value).replace(/[^\p{L}\p{N}]+/gu,'-')+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);$('diplomaStatus').textContent='PDF klar for lagring.'}catch{$('diplomaStatus').textContent='PDF kunne ikkje lagast. Prøv igjen.'}finally{save.disabled=!cleanName(name.value)}};
 refresh();return {refresh,open};
}
