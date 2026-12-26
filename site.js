const pictures=[["tintetra-set","Kurumsal baskı seti","matbaa","Kartvizit"],["tintetra-metal","Metal üzerine lazer","lazer-markalama","Metal plaka"],["tintetra-wear","Logolu tekstil","tekstil-baski","Şapka"],["tintetra-hero","Geniş format baskı","dijital-baski","Dijital baskı"],["1","Kurumsal hediye seti","promosyon","Kurumsal hediye setleri"],["5","Işıklı cephe tabelası","acik-hava","Tabela"],["7","Markalı ambalaj","matbaa","Ambalaj"],["6","Renk ve kimlik tasarımı","grafik-tasarim","Kurumsal kimlik"]];const one=(q,ctx=document)=>ctx.querySelector(q)
const all=(q,ctx=document)=>[...ctx.querySelectorAll(q)]
const menu=one('.menu'),nav=one('nav')
nav.setAttribute('aria-label','Ana menü')
const compact=matchMedia('(max-width:1100px)')
const roots=all(':scope > details',nav)
const serviceList=one('details:nth-of-type(2) > div',nav)
const serviceItems={"matbaa":["Kartvizit","Broşür","Katalog","Cepli dosya","Antetli kâğıt","Zarf","Etiket","Sticker","Karton kesim","Ambalaj","Roll-up"],"promosyon":["Kalem","Ajanda","Termos","Kupa","Çakmak","Anahtarlık","Bez çanta","Yaka ipi","Kurumsal hediye setleri"],"lazer-markalama":["Fiber lazer","Metal markalama","Logo ve isim kazıma","Termos","Kalem","Metal plaka","Silindirik yüzey markalama"],"dijital-baski":["UV baskı","DTF baskı","Süblimasyon","Transfer baskı","Ahşap baskı","Cam baskı","Akrilik baskı"],"tekstil-baski":["Tişört","Sweatshirt","Bez çanta","Kurumsal tekstil","DTF transfer baskı"],"acik-hava":["Branda","Mesh branda","Folyo","One way vision","Vitrin giydirme","Tabela","Cephe baskısı","Afiş baskı"],"grafik-tasarim":["Kurumsal kimlik","Kartvizit","Katalog","Broşür","Etiket","Promosyon","Baskı öncesi tasarım"]}
const branches=[]
function openMenu(state){
 nav.classList.toggle('show',state)
 menu.setAttribute('aria-expanded',String(state))
}
function hoverable(e){return e.pointerType==='mouse' && !compact.matches}
const timers=new WeakMap()
function cancel(node){clearTimeout(timers.get(node))}
function later(node,fn,ms){cancel(node);timers.set(node,setTimeout(fn,ms))}
function expand(row,open){
 cancel(row)
 const btn=one('button',row),panel=one('.products-panel',row)
 btn.setAttribute('aria-expanded',String(open))
 row.classList.toggle('expanded',open)
 panel.hidden=!open
 if(!open)return
 for(const sibling of branches)if(row!==sibling)expand(sibling,false)
 if(!compact.matches){
  const rect=row.getBoundingClientRect()
  panel.classList.toggle('to-left',rect.right+258>innerWidth)
  const shift=Math.max(0,Math.min(row.offsetTop+12,innerHeight-serviceList.getBoundingClientRect().top-panel.offsetHeight-16))
  panel.style.setProperty('--offset',shift+'px')
 }
}
function closeGroup(d){
 cancel(d)
 d.open=false
 if(d.contains(serviceList))branches.forEach(row=>expand(row,false))
}
function reveal(d){
 cancel(d)
 roots.forEach(other=>{if(other!==d)closeGroup(other)})
 d.open=true
}
function closeAll(){
 roots.forEach(closeGroup)
 openMenu(false)
}
for(const link of all(':scope > a',serviceList)){
 const key=link.getAttribute('href').split('/').pop().replace(/\.html$/,'')
 if(!serviceItems[key])continue
 const row=document.createElement('section'),toggle=document.createElement('button'),panel=document.createElement('section')
 row.className='service-row'
 toggle.type='button'
 toggle.className='product-toggle'
 const title=link.textContent.trim()
 toggle.setAttribute('aria-label',title+' seçenekleri')
 toggle.setAttribute('aria-expanded','false')
 toggle.setAttribute('aria-controls','quick-'+key)
 panel.className='products-panel'
 panel.id='quick-'+key
 panel.hidden=true
 const label=document.createElement('strong')
 label.textContent='Teklif için ürün seçin'
 panel.append(label)
 for(const product of serviceItems[key]){
  const a=document.createElement('a')
  a.textContent=product
  a.href='iletisim.html?h='+key+'&p='+encodeURIComponent(product)+'#teklif'
  panel.append(a)
 }
 link.replaceWith(row)
 row.append(link,toggle,panel)
 branches.push(row)
 row.onpointerenter=e=>{
  if(!hoverable(e))return
  cancel(row)
  const existing=one('.service-row.expanded',serviceList)
  if(existing&&row!==existing)later(row,()=>expand(row,true),125)
  else expand(row,true)
 }
 row.onpointerleave=e=>{
  if(!hoverable(e))return
  later(row,()=>{if(!row.matches(':hover')&&!row.contains(document.activeElement))expand(row,false)},240)
 }
 panel.onpointerenter=()=>cancel(row)
 toggle.onclick=()=>expand(row,panel.hidden)
 row.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'&&(e.target===toggle||e.target===link)){
   e.preventDefault();expand(row,true);one('a',panel).focus()
  }
  if(e.key==='ArrowLeft'&&!panel.hidden){
   e.preventDefault();expand(row,false);toggle.focus()
  }
 })
}
for(const d of roots){
 const trigger=one('summary',d)
 d.onpointerenter=e=>{if(hoverable(e))reveal(d)}
 d.onpointerleave=e=>{
  if(!hoverable(e))return
  later(d,()=>{if(!d.matches(':hover')&&!(d.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')))closeGroup(d)},230)
 }
 trigger.addEventListener('click',e=>{
  e.preventDefault()
  if(d.open&&e.detail&&e.pointerType==='mouse'&&!compact.matches){cancel(d);return}
  if(d.open)closeGroup(d);else reveal(d)
 })
 trigger.onkeydown=e=>{
  if(e.key==='ArrowDown'){e.preventDefault();reveal(d);one('a',d).focus()}
 }
}
menu.onclick=()=>{if(nav.classList.contains('show'))closeAll();else openMenu(true)}
function dismiss(target){
 for(const d of roots)if(!d.contains(target)||target?.closest('a'))closeGroup(d)
 if(!menu.contains(target)&&(!nav.contains(target)||target?.closest('a')))openMenu(false)
 all('.spot button').forEach(b=>{if(!b.closest('.spot').contains(target))b.setAttribute('aria-expanded','false')})
}
document.addEventListener('click',e=>dismiss(e.target))
document.addEventListener('focusin',e=>{
 if(!nav.contains(e.target)&&!menu.contains(e.target)){closeAll();return}
 for(const d of roots)if(!d.contains(e.target))closeGroup(d)
 for(const row of branches)if(!row.contains(e.target))expand(row,false)
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 const row=one('.service-row.expanded',nav),d=one('details[open]',nav)
 if(row){expand(row,false);if(row.contains(document.activeElement))one('button',row).focus();return}
 if(d){closeGroup(d);one('summary',d).focus();return}
 if(nav.classList.contains('show'))menu.focus()
 dismiss(null)
})
compact.addEventListener('change',closeAll)
function swipe(el,move){
 let start
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 el.addEventListener('touchend',e=>{
 if(!start)return
 let end=e.changedTouches[0],dx=end.clientX-start.clientX
 if(Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(end.clientY-start.clientY))move(dx<0?1:-1)
 start=null
 },{passive:true})
}
const stage=one('.stage')
if(stage){
 let slide=0
 const scenes=all('.scene')
 function show(delta){
 dismiss(null)
 slide=(slide+delta+scenes.length)%scenes.length
 scenes.forEach((s,i)=>{
 let img=one('img',s)
 if(img&&i===slide&&!img.getAttribute('src'))img.src=img.dataset.src
 s.classList.toggle('selected',i===slide)
 s.inert=i!==slide
 })
 one('.meter b').textContent='0'+(slide+1)
 one('.meter span').style.width=(slide+1)*25+'%'
 one('.controller .sr').textContent=pictures[slide][1]
 }
 one('.hero .back').onclick=()=>show(-1)
 one('.hero .forward').onclick=()=>show(1)
 swipe(stage,d=>{if(slide!==0)show(d)})
 all('.spot button').forEach(b=>b.onclick=()=>b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true')))
 one('.hero').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(-1);if(e.key==='ArrowRight')show(1)})
 const items=all('.list details')
 items.forEach(el=>{
 el.ontoggle=()=>{if(!el.open)return
 items.forEach(other=>{if(other!==el)other.open=false})
 if(matchMedia("(max-width:820px)").matches && el.getBoundingClientRect().top<76)el.scrollIntoView({block:"start"})
 let pic=one('.showpic img'),next=one('img',el)
 pic.src=next.src;pic.alt=next.alt
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)pic.animate([{opacity:.5,transform:'scale(1.04)'},{opacity:1,transform:'scale(1)'}],{duration:420})
 }
 })
}
let filter=-1
const search=one('.search input')
function normalize(s){return s.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function apply(){
 all('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.pick)===filter)))
 const keyword=normalize(search?.value||'')
 all('[data-s]').forEach(group=>{
 let hide=filter!==-1&&Number(group.dataset.s)!==filter
 if(search){
 const links=all('.chips a',group)
 links.forEach(a=>a.hidden=!normalize(a.textContent).includes(keyword))
 hide=hide||links.every(a=>a.hidden)
 }
 group.hidden=hide
 })
 if(search)one('#empty').hidden=!!one('.catalog:not([hidden])')
}
all('[data-pick]').forEach(b=>b.onclick=()=>{filter=Number(b.dataset.pick);apply()})
if(search){search.oninput=apply;one('#reset').onclick=()=>{filter=-1;search.value='';apply();search.focus()}}
const dlg=one('dialog')
let current
function display(index){
 current=index
 let [src,n,s,p]=pictures[index]
 one('img',dlg).src='media/'+src+'.webp?v=tintetra'
 one('img',dlg).alt=one('h3',dlg).textContent=n
 one('.btn',dlg).href='iletisim.html?h='+s+'&p='+encodeURIComponent(p)+'#teklif'
 if(!dlg.open)dlg.showModal()
}
function browse(delta){
 let ids=all('.photo:not([hidden])').map(b=>Number(b.dataset.index))
 display(ids[(ids.indexOf(current)+delta+ids.length)%ids.length])
}
all('.photo').forEach(b=>b.onclick=()=>{
 let only=all('.photo:not([hidden])').length===1
 one('.back',dlg).hidden=one('.forward',dlg).hidden=only
 display(Number(b.dataset.index))
})
one('.close',dlg).onclick=()=>dlg.close()
one('.back',dlg).onclick=()=>browse(-1)
one('.forward',dlg).onclick=()=>browse(1)
dlg.onkeydown=e=>{if(e.key==='ArrowRight')browse(1);if(e.key==='ArrowLeft')browse(-1)}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
swipe(dlg,browse)
const form=one('#teklif')
if(form){
 const params=new URLSearchParams(location.search)
 const service=one('select',form)
 const product=one('input',form)
 const details=one('textarea',form)
 service.value=params.get('h')||''
 product.value=(params.get('p')||'').slice(0,250)
 product.oninput=()=>product.setCustomValidity('')
 form.onsubmit=e=>{
  e.preventDefault()
  if(!product.value.trim()){
   product.setCustomValidity('Lütfen ürün ve adet bilgisi girin.')
   product.reportValidity()
   return
  }
  const message=['Merhaba TINTETRA, teklif almak istiyorum.',service.selectedOptions[0].textContent,product.value.trim(),details.value.trim()].filter(Boolean).join('\n')
  const dest=new URL('https://wa.me/905385926467')
  dest.searchParams.set('text',message)
  window.location.assign(dest.href)
 }
}

// Real-time material pass. Shared orthographic camera with the CPU fallback.
function showroom(canvas,imprint){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'})
 if(!gl)return
 const program=gl.createProgram()
 function shader(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`#version 300 es
 precision highp float;
 layout(location=0) in vec3 vertex;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec2 uv;
 layout(location=3) in float material;
 uniform vec4 cam,view;
 uniform vec2 offset;
 out vec3 P,N;
 out vec2 U;
 flat out int M;
 void main(){
  P=vertex; N=normal; U=uv; M=int(material+.5);
  float f=P.z*cam.y-P.x*cam.x;
  vec2 xy=vec2(P.x*cam.y+P.z*cam.x,f*cam.z-P.y*cam.w);
  gl_Position=vec4((xy+offset)*view.xy+view.zw,-(f*cam.w+P.y*cam.z)/1800.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 P,N;
 in vec2 U;
 flat in int M;
 uniform vec4 cam;
 uniform vec2 cursor;
 uniform sampler2D ink;
 out vec4 result;
 float h(vec3 p){
  p=fract(p*.1031);p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float box(vec2 p,vec2 b){
  vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);
 }
 float shadow(float d,float radius){return 1.-smoothstep(-radius*.45,radius,d);}
 float occ(float d,float r){return .54*shadow(d,7.)+.22*shadow(d,r);}
 mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 float panel(vec3 v,vec3 l,float w,float sharp){
  vec3 r=normalize(vec3(v.x,v.y*w,v.z));
  vec3 p=normalize(vec3(l.x,l.y*w,l.z));
  return pow(max(dot(r,p),0.),sharp);
 }
 void main(){
  vec3 V=vec3(-cam.x*cam.w,cam.z,cam.y*cam.w);
  vec3 n=normalize(N);
  vec2 loc=P.xz;
  vec2 bag=loc-vec2(-81,-119),cup=loc-vec2(148,-30);
  vec2 book=spin(-.08)*(loc-vec2(-120,106)),cards=spin(.04)*(loc-vec2(148,160));
  vec2 pen=spin(-.08)*(loc-vec2(20,101));
  float grit=h(floor(P*1.88))-.5;
  float dust=h(floor(P*3.6))-.5;
  if(M==0){
    float ao=occ(box(bag,vec2(149,55)),65.)+occ(length(cup)-54.,66.);
    ao+=occ(box(book,vec2(110,145)),25.)+occ(box(cards,vec2(83,46)),22.);
    ao+=.59*shadow(box(pen,vec2(5,106)),9.);
    float broad=.14*shadow(box(bag-vec2(34,-20),vec2(158,61)),78.);
    broad+=.16*shadow(length(cup-vec2(39,-24))-65.,75.);
    broad+=.15*shadow(box(book-vec2(10,-5),vec2(110,148)),18.)+.17*shadow(box(cards-vec2(12,-5),vec2(81,48)),16.);
    float light=clamp(1.-min(.92,ao+broad),0.,1.);
    result=vec4(mix(vec3(.96,.955,.95),vec3(1),light)*light,1);return;
  }
  vec3 L=normalize(vec3(-.7+cursor.x*.34,1.15,.6+cursor.y*.3));
  float key=max(dot(n,L),0.);
  float up=max(n.y,0.);
  float diff=.44+.53*key+.16*up;
  vec3 R=reflect(-V,n);
  float sheen=panel(R,L,.4,6.);
  float line=panel(R,vec3(-.86,.55,.09),.33,78.);
  float rim=panel(R,vec3(.94,.6,-.75),.33,24.);
  float grazing=pow(1.-abs(dot(V,n)),3.);
  vec3 c=vec3(.105,.108,.12)*diff;
  float rough=.038;
  float metal=0.;
  vec3 cyan=vec3(.0,.69,.965),magenta=vec3(.963,.0,.56),yellow=vec3(1.,.95,.0);
  float ambient=1.;
  if(M==1||M==2||M==3){
    c=cyan*(.63+.55*key+.07*up);
    if(M==1){
      float d=(U.x-.5)*136.+P.y;
      vec3 paper=vec3(.96,.965,.975);
      vec3 faceInk=d < -101. ? vec3(.076) : d < -66. ? yellow : d < -31. ? magenta : d < 4. ? cyan : paper;
      c=faceInk*(.73+.335*key+.045*up);
    }
    c+=vec3(.09,.085,.05)*sheen+vec3(.062,.042,.012)*line;
    if(M==1){
      float fold=abs(bag.x);
      c+=.014*sin(P.x*.032+P.y*.006)+.04*exp(-abs(fold-147.));
      c*=1.-.13*exp(-abs(fold-146.)*.7);
      vec2 t=U;
      float mark=texture(ink,t).a;
      float glint=texture(ink,t+vec2(.003,-.003)).a;
      c+=.23*(glint-mark);
      vec3 label=texture(ink,t).rgb;
      if(min(label.r,min(label.g,label.b))>.76)label=vec3(.058);
      c=mix(c,label*(.84+.22*key)+.043*sheen+.024*line,mark);
      float ey=length(vec2(abs(bag.x)-65.,P.y-258.));
      c*=1.-.45*shadow(ey-5.,6.);
      float rope=abs(abs(bag.x)-69.);
      c*=1.-.21*shadow(rope-4.,4.)*smoothstep(248.,262.,P.y);
      c*=1.-.20*exp(-abs(P.y-16.)*.06);
    }
    if(M==2)c*=.73+.14*sign(bag.y)+.11*abs(bag.y)/56.;
    if(M==3)c*=.32+.38*smoothstep(181.,282.,P.y);
  }else if(M==4){
    float f=sin(U.x*6.28+U.y*2.9)*.5+.5;
    c=vec3(.068+.109*f+.09*key+.125*sheen+.036*grazing);
  }else if(M==5||M==6||M==7||M==8){
    c+=.17*sheen+.047*line+.12*rim+.074*grazing;
    c+=.172*panel(R,vec3(-1.,.2,.3),.22,14.)+.093*panel(R,vec3(.78,.24,-.3),.18,24.);
    if(M==5){
     c+=.058*panel(R,vec3(.72,.1,.8),.28,16.);
     c+=vec3(.005,.045,.064)*max(0.,-n.x);
     c*=1.-.43*shadow(P.y-5.,15.);
     rough=.061;
    }
    if(M==6||M==7){
      c=vec3(.103,.11,.126)*diff+vec3(.096*sheen+.088*grazing+.052*line+.078*max(0.,-P.x/220.));
      if(M==6){
        rough=.075;
        float groove=abs(book.x+98.);
        c*=1.-.4*exp(-groove);
        c+=.054*exp(-abs(groove-2.));
        c*=1.-.52*shadow(abs(book.x-87.)-7.,5.);
        float seam=abs(box(book,vec2(104,140))+1.);
        if(seam<.8&&fract((abs(book.x)+abs(book.y))*.215)<.74)c+=.087;
        c*=1.-.45*shadow(book.y+130.,50.);
      }
    }
    if(M!=8){
      vec4 m=texture(ink,U);
      float stamp=texture(ink,U+vec2(.004,-.005)).a-m.a;
      c+=stamp*.22;
      float gl=sin((P.x+P.z*.53+cursor.x*58.)*.074+cam.x*5.);
      vec3 foil=vec3(.77,.79,.83)+.138*gl+.29*pow(max(gl,0.),7.)+.25*sheen;
      c=mix(c,mix(m.rgb*(.92+.12*key),foil,step(.82,min(m.r,min(m.g,m.b)))),m.a);
    }else if(P.y>287.&&P.y<319.){
      c*=.65+.35*sin(atan(n.x,n.z)*164.);
    }
  }else if(M==9){
   c=vec3(.12,.13,.15)+.49*sheen+.74*rim+.47*line+.24*grazing;
   c+=.38*smoothstep(.33,.37,R.x)+.36*shadow(abs(R.y-.3)-.18,.054);
   rough=.065;
  }else if(M==10||M==11){
    c=(M==10?cyan:(P.y<11. ? cyan : P.y < 21. ? magenta : yellow))*(.87+.12*key)*(.89+.09*sin(P.y*5.8)+.05*sin(P.y*8.6));
    if(M==10)c*=.72+.3*smoothstep(2.,8.,P.y)*(1.-smoothstep(20.,24.,P.y));
  }else if(M==12){
    c=vec3(.062,.064,.07)+.067*sheen+.028*sin(book.y*4.5)+.015*sin(book.x*8.);
  }else if(M==13)c=magenta*(.75+.22*key);
  else c+=.05*sheen+.04*rim;
  if(M!=1&&M!=2&&M!=3)ambient*=1.-.13*exp(-abs(box(bag,vec2(150,56)))/20.);
  ambient*=1.-.25*exp(-P.y*.14);
  c=c*ambient+rough*(grit+.52*dust);
  result=vec4(c,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const map=document.createElement('canvas');map.width=map.height=768
 const ctx=map.getContext('2d')
 ctx.scale(.84,.84);ctx.translate(27,4)
 imprint(ctx)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map)
 for(let dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE)
 gl.generateMipmap(gl.TEXTURE_2D)
 const verts=[]
 function quad(a,b,c,d){verts.push(...a,...b,...c,...a,...c,...d)}
 function grid(w,h,vertex){
   let prev
   for(let y=0;y<=h;y++){
    const curr=[]
    for(let x=0;x<=w;x++){
      curr.push(vertex(x/w,y/h))
      if(x&&y)quad(prev[x-1],prev[x],curr[x],curr[x-1])
    }
    prev=curr
   }
 }
 const {sin,cos,PI,hypot,abs}=Math,turn=2*PI
 function model(x,y,z,a=0){
  const s=sin(a),c=cos(a)
  return ([i,j,k],[u,v,w],m,t=[0,0])=>[x+i*c+k*s,y+j,z+k*c-i*s,u*c+w*s,v,w*c-u*s,...t,m]
 }
 const world=model(0,0,0)
 grid(1,1,(u,v)=>world([3000*(u-.5),0,3000*(v-.5)],[0,1,0],0))
 function lathe(at,rings,segments=96,axis=false){
  for(let i=1;i<rings.length;i++){
   let [a,r]=rings[i-1],[b,q,m]=rings[i],s=r-q
   let len=hypot(s,b-a)
   grid(segments,1,(u,v)=>{
    const w=u*turn,R=r+(q-r)*v,Y=a+(b-a)*v
    const orient=(x,y,z)=>axis?[x,z,y]:[x,y,z]
    const t=[((u+.25)% .5-.25)*turn*57/62+.5,(196-Y)/62]
    return at(orient(R*sin(w),Y,R*cos(w)),orient((b-a)*sin(w)/len,s/len,(b-a)*cos(w)/len),m,t)
   })
  }
 }
 const bag=model(-81,0,-119)
 for(let sign of [-1,1]){
   for(let inside of [false,true]){
     grid(48,18,(u,v)=>{
       let x=(u-.5)*300,y=v*281+1
       const bow=sin(u*PI)*sin(v*PI)*2.8
       return bag([x,y,sign*(56+bow-(inside?1:0))],[-.026*cos(u*PI),-.031*cos(v*PI),sign*(inside?-1:1)],inside?3:1,[sign*x/136+.5,(219-y)/136])
     })
     grid(2,5,(u,v)=>bag([sign*(150-25*(1-abs(2*u-1))*v-(inside?1:0)),1+281*v,(u-.5)*112],[sign*(inside?-1:1),0,(u-.5)*.6],inside?3:2))
   }
   for(let x of [-65,65]){
    lathe((p,n,m)=>bag([x+p[0],258+p[1],sign*(56+p[2])],n,m),[[0,8],[1,8,9],[2,7,9],[2,5,9],[2.1,0,14]],40,true)
   }
   for(let thread=0;thread<3;thread++)grid(196,10,(u,v)=>{
     let t=PI*u,ang=u*turn*33+thread*turn/3
     let x=-65*cos(t),y=258+107*sin(t),z=sign*(59+sin(t)*6)
     const angle=Math.atan2(107*cos(t),65*sin(t)),nx=sin(angle),ny=-cos(angle)
     const l=v*turn,off=1.85*cos(ang)+2.64*cos(l)
     return bag([x+off*nx,y+off*ny,z+sign*(1.85*sin(ang)+2.64*sin(l))],[cos(l)*nx,cos(l)*ny,sign*sin(l)],4,[10*v,200*u])
   })
 }
 grid(1,1,(u,v)=>bag([(u-.5)*300,1,(v-.5)*112],[0,1,0],3))
 lathe(model(148,0,-30,-.48),[[0,0],[0,50,14],[1,53,8],[3,55,8],[6,56.5,8],[9,57,5],[245,57,5],[250,56.6,5],[255,55,5],[260,51,5],[264,45,5],[266,44,9],[276,44,9],[277,44,14],[278,45,14],[280,47.5,8],[283,48,8],[321,48,8],[324,47.3,8],[325,46,8],[326,44,8],[326,43,9],[325,42,14],[325,0,8]],144)
 function solid(at,w,h,d,r,m,logo){
   const half=[w/2,h/2,d/2]
   function edge(v,q){
    return v<.25?-q+r*4*v:v>.75?q-r*4*(1-v):(v-.5)*4*(q-r)
   }
   for(let i of [0,1,2])for(let face of [-1,1]){
     const j=(i+2)%3,k=(i+1)%3
     grid(20,20,(u,v)=>{
       const p=[0,0,0];p[i]=face*half[i];p[j]=edge(u,half[j]);p[k]=edge(v,half[k])
       const b=p.map((x,i)=>Math.sign(x)*Math.min(abs(x),half[i]-r)),n=p.map((x,i)=>x-b[i]),l=hypot(...n)
       const xyz=b.map((x,i)=>x+n[i]*r/l)
       const uv=logo&&i===1&&face>0?[.5+(p[0]+(m===6?6:0))/logo,.5+p[2]/logo]:[0,0]
       return at(xyz,n,m,uv)
     })
   }
 }
 const book=(y,x=0,z=0)=>model(-120+x*cos(-.08)+z*sin(-.08),y,106+z*cos(-.08)-x*sin(-.08),-.08)
 solid(book(13),214,21,286,2,10)
 solid(book(1.9),222,3.8,294,1.8,14)
 solid(book(24.4),222,4.3,294,2,6,100)
 solid(book(13,-108),7,26,294,3,14)
 solid(book(27.1,87),14,1.7,294,0.75,12)
 for(let k of [-147,147])solid(book(14,87,k),14,27,1.5,.72,12)
 solid(book(2,-33,152),12,1.1,34,.48,13)
 solid(model(148,16,160,.04),168,31,94,.7,11)
 solid(model(148,32,160,.04),168.6,1.1,94.6,.5,7,61)
 lathe(model(20,8,101,-.08),[[-117,0],[-117,7,9],[-115,8,9],[-112,8,9],[-110,8,8],[-34,8,8],[-33,8,9],[-31,8,9],[-28,8,13],[-27,8,9],[-25,7.5,9],[75,6.8,8],[84,6,8],[86,6,9],[111,1.6,9],[117,0,14]],44,true)
 solid(model(25,15.5,33,-.08),4,2,75,.8,9)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW)
 ;[3,3,2,1].forEach((size,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,36,[0,12,24,32][i])})
 const [cam,view,mouse,offset]=['cam','view','cursor','offset'].map(n=>gl.getUniformLocation(program,n))
 const count=verts.length/9
 gl.enable(gl.DEPTH_TEST)
 return (sa,ca,sp,cp,w,h,k,x,y,rx,ry)=>{
   gl.viewport(0,0,w,h)
   gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform4f(cam,sa,ca,sp,cp)
   gl.uniform4f(view,2*k/w,-2*k/h,2*x/w-1,1-2*y/h)
   gl.uniform2f(offset,0,0)
   gl.uniform2f(mouse,rx,ry)
   gl.drawArrays(gl.TRIANGLES,0,count)
 }
}

// Orthographic product stage. Coordinates in model units, Y up.
function createStudio(stage){
 const canvas=stage.querySelector('canvas'),sheet=document.createElement('canvas'),c=sheet.getContext('2d',{alpha:false})
 if(!c)return
 const scene=canvas.parentElement,marks=[...scene.querySelectorAll('.spot')],reset=scene.querySelector('.reset')
 const tau=2*Math.PI,{sin,cos,abs,max,min}=Math
 const clamp=(x,a,b)=>max(a,min(x,b))
 const init=.48,tilt=.48
 let yaw=init,pitch=tilt,az=init,el=tilt,hover=0,lift=0,raf=0,down=null,width,height,scale,ox,oy,sa,ca,sp,cp
 const lowMotion=matchMedia('(prefers-reduced-motion:reduce)')
 const grain=document.createElement('canvas')
 grain.width=grain.height=180
 const gc=grain.getContext('2d'),pixels=gc.createImageData(180,180)
 for(let i=0;i<pixels.data.length;i+=4){
   let v=Math.random()>.5?255:0
   pixels.data.set([v,v,v,Math.floor(Math.random()*28)],i)
 }
 gc.putImageData(pixels,0,0)
 const texture=c.createPattern(grain,'repeat')
 texture.setTransform(new DOMMatrix().scale(.54))
 function project(x,y,z){return [x*ca+z*sa,(z*ca-x*sa)*sp-y*cp]}
 function plane(a,b,d,paint){
   c.save()
   c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],...a)
   paint()
   c.restore()
 }
 const gradient=(x,y,u,v,...stops)=>{
   const g=c.createLinearGradient(x,y,u,v)
   stops.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(stops.length-1),s))
   return g
 }
 function rect(x,y,w,h,color,r=0,rough=0){
   c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
   if(rough){c.save();c.globalAlpha=rough;c.fillStyle=texture;c.fill();c.restore()}
 }
 function oval(x,y,w,h,paint){
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=paint;c.fill()
 }
 function stroke(points,color,size=1){
   c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
   c.strokeStyle=color;c.lineWidth=size;c.stroke()
 }
 function imprint(c,reverse=true,letters=true){
   c.save()
   c.translate(61,13);c.scale(1.8,1.8)
   const parts=["M0 97L73 0H249L134 97Z","M249 0H410L342 97H249Z","M134 97L249 0V125L134 219Z","M134 218L249 124V272L134 353Z"],palette=['#00aeef','#ec008c','#fff200',reverse?'#fafafa':'#141414']
   parts.forEach((d,i)=>{c.fillStyle=palette[i];c.fill(new Path2D(d))})
   c.restore()
   if(letters){
    c.save();c.translate(9,736);c.scale(.786,.786)
    c.fillStyle=reverse?'#fff':'#141414';c.fill(new Path2D('M0 0H131V41H89V158H42V41H0ZM143 0H191V158H143ZM206 0H252L303 75V0H351V158H305L252 80V158H206ZM362 0H485V41H447V158H400V41H362ZM496 0H609V40H543V58H604V97H543V117H615V158H496ZM624 0H747V41H709V158H662V41H624ZM758 0H836C904 0 913 80 860 99L896 158H844L813 104H805V158H758ZM805 37V68H829C850 68 851 37 829 37ZM893 158L954 0H1008L1071 158H1018L1008 129H951L941 158ZM965 93H995L980 47Z'),'evenodd')
    c.restore()
   }
 }
 let gpu,rx=0,ry=0
 try{gpu=showroom(canvas,imprint)}catch(error){console.warn(error)}
 let fallback
 if(!gpu){
   fallback=canvas.getContext('2d')
   if(!fallback){canvas.before(sheet);canvas.style.position="absolute";canvas.style.opacity='0'}
 }
 function brand(x,y,w,dark=false,letters=true,c=sheet.getContext('2d')){
   c.save();c.translate(x-w/2,y-w*(letters?.52:.4));c.scale(w/860,w/860)
   imprint(c,!dark,letters)
   c.restore()
 }
 const label=document.createElement('canvas')
 label.width=256;label.height=300
 brand(128,150,240,false,true,label.getContext('2d'))
 function obj(x,z,angle=0){
   const a=cos(angle),b=sin(angle)
   const pt=(u,y,v)=>project(x+u*a+v*b,y,z+v*a-u*b)
   
   return {x,z,pt,depth:z*ca-x*sa,ang:angle+yaw,
    top(y,draw){plane(pt(0,y,0),pt(1,y,0),pt(0,y,1),draw)},
    front(z,y,draw,flip=1){plane(pt(0,y,z),pt(flip,y,z),pt(0,y-1,z),draw)},
    side(x,y,draw,flip=1){plane(pt(x,y,0),pt(x,y,flip),pt(x,y-1,0),draw)}
   }
 }
 function floor(o,w,d,reach){
  o.top(0,()=>{
   for(let [alpha,dx,dz,n] of [[.13,reach*.55,reach*.46,35],[.19,reach*.23,reach*.18,16],[.33,2,1,4]]){
    c.save();c.translate(dx*cos(o.ang),dz+dx*sin(o.ang))
    for(let i=1;i<=12;i++){
     let a=n*(i/6-1)
     let color='rgba(14,13,14,'+alpha/12+')'
     if(w===d)oval(0,0,w/2+a,d/2+a,color)
     else rect(-w/2-a,-d/2-a,w+2*a,d+2*a,color,max(0,min(w/2+a,d/2+a,n*.67+a)))
    }
    c.restore()
   }
  })
 }
 function bag(o){
  const H=282,W=150,D=56
  const face=cos(o.ang)>0?1:-1,side=sin(o.ang)>0?-1:1
  function cord(z,dir){
   o.front(z,H,()=>{
    const g=gradient(-72,-80,70,26,'#0b0a0a','#393738','#171619','#333236','#111')
    c.lineCap='round'
    for(let k of [-1,1]){
     oval(65*k,24,6.3,6.3,'#9c3106');oval(65*k,24,5.3,5.3,'#131315')
    }
    function rope(dx,dy,tint,n){
     c.save();c.translate(dx,dy);c.beginPath();c.moveTo(-65,24)
     c.bezierCurveTo(-65,-13,-69,-83,-1,-83);c.bezierCurveTo(66,-83,65,-18,65,24)
     c.strokeStyle=tint;c.lineWidth=n;c.stroke();c.restore()
    }
    if(dir===face){
     c.save();c.beginPath();c.rect(-145,0,290,200);c.clip();rope(3,2,'#4e1b0055',10);c.restore()
    }
    rope(0,0,'#0e0f13',8.8);rope(0,0,g,7.6);rope(-1.6,-1,'#ffffff22',1.7)
    c.setLineDash([.36,1.55]);rope(0,0,'#ffffff24',6.8)
   },dir)
  }
  cord(-face*(D+1),-face)
  o.top(H,()=>{
    rect(-W,-D,W*2,D*2,gradient(0,-D,0,D,'#007aa3','#12364b','#00779f'))
    c.strokeStyle='#6fcfea';c.lineWidth=1.3;c.strokeRect(-W,-D,W*2,2*D)
    for(let j of [1,-1]){
     c.beginPath();c.moveTo(j*W,-D);c.lineTo(j*(W-31),0);c.lineTo(j*W,D);c.closePath()
     c.fillStyle='#006fa3';c.fill()
    }
  })
  if(abs(sin(o.ang))>.001)o.side(side*W,H,()=>{
    rect(-D,0,2*D,H,gradient(-D,0,D,0,'#00aeef','#007eab',[.496,'#006188'],[.5,'#0093cf'],'#00aeef'),0,.4)
    stroke([[-D,H],[0,H-48],[D,H]],'#002d4788',1)
    stroke([[0,H-48],[0,0]],'#00183055',.8)
  })
  if(abs(cos(o.ang))>.001)o.front(face*D,H,()=>{
    rect(-W,0,W*2,H,gradient(-W,0,W,H,'#f8fafc','#e7ebef','#f2f4f6','#d1d6de'),0,.43)
    rect(-W,0,W*2,1.6,'#ffffff77');rect(-W,0,1.3,H,'#afbccc77')
    for(let i of [-65,65]){oval(i,24,8,8,steel(i-8,16));oval(i,24,5.5,5.5,'#111')}
    rect(-W,H-80,W*2,80,gradient(0,H-80,0,H,'#11224400','#27395529'))
    c.save();c.beginPath();c.rect(-W,0,2*W,H);c.clip()
    ;['#00aeef','#ec008c','#fff200','#141414'].forEach((col,i)=>{
      const yy=H-4+35*i;c.beginPath();c.moveTo(-W,yy-W);c.lineTo(W,yy+W);c.lineTo(W,H+170);c.lineTo(-W,H+170);c.closePath();c.fillStyle=col;c.fill()
    })
    c.restore()
    brand(0,131,129,true)
    rect(-W,0,W*2,H,gradient(-150+rx*94,0,150+rx*94,H,'#fff0','#ffffff19','#fff0','#25354422'))
  },face)
  cord(face*(D+1),face)
 }
 const steel=(x,w)=>gradient(x,0,x+w,0,'#33373c','#bcbfc0','#fff','#989a9d','#414246','#c9c9c9','#f5f6f7','#7e8386','#31333b')
 function flask(o){
  const [x,y]=o.pt(0,0,0)
  c.save();c.translate(x,y)
  const r=57
  const shade=gradient(-r+rx*14,0,r,0,'#121315',[.08,'#26272a'],[.24,'#505155'],[.36,'#393a3d'],[.63,'#141517'],[.8,'#08090b'],[.94,'#151619'],'#353637')
  function tube(y0,y1,w,paint,rough=0){
    const by=-y0*cp,ty=-y1*cp
    c.beginPath();c.ellipse(0,by,w,w*sp,0,0,Math.PI)
    c.ellipse(0,ty,w,w*sp,0,Math.PI,tau);c.closePath()
    c.fillStyle=paint;c.fill()
    if(rough){c.globalAlpha=rough;c.fillStyle=texture;c.fill();c.globalAlpha=1}
    oval(0,ty,w,w*sp,paint)
  }
  tube(0,5,55,'#121214')
  tube(3,256,r,shade,.34)
  tube(256,260,r-.5,shade)
  tube(260,262,r-1.6,shade)
  tube(262,264,r-3,shade)
  tube(264,266,r-6,shade)
  tube(266,268,47,'#131415')
  tube(268,282,46,steel(-46,92))
  tube(282,285,46,'#0a0a0c')
  tube(285,324,49,shade,.26)
  for(let i=-48;i<=48;i+=1.9){
   const q=sp*Math.sqrt(49*49-i*i)
   stroke([[i,q-321*cp],[i,q-288*cp]],'#0005',.66)
  }
  tube(324,326,48,'#0c0e10')
  oval(0,-326*cp,48,48*sp,gradient(-48,-326*cp-12,40,-326*cp+12,'#525358','#26272a','#16171a'))
  oval(0,-326*cp,43,43*sp,'#101112')
  oval(0,-326*cp,41.5,41.5*sp,gradient(-42,-326*cp,34,-326*cp,'#37383d','#191a1e'))
  // Project the two opposite prints onto the cylindrical wall.
  const b=yaw-init,dir=b-Math.PI*Math.round(b/Math.PI)
  c.save()
  c.beginPath();c.rect(-r,-225*cp,2*r,147*cp+r*sp);c.clip()
  for(let i=0;i<64;i++){
    const t=dir+(i-32)*.94/r
    if(cos(t)<=0)continue
    const dx=r*sin(t),dw=r*(sin(t+.94/r)-sin(t))
    if(dw<=0)continue
    c.drawImage(label,i*4,0,4,300,dx,-195*cp+r*cos(t)*sp,dw+.28,70*cp)
  }
  c.restore();c.restore()
 }
 function stationery(o,book){
   const a=book?111:84,d=book?147:47,H=book?26:32
   const face=cos(o.ang)>0?1:-1,side=sin(o.ang)>0?-1:1
   function edge(w,right){
     rect(-w,0,2*w,H,'#121316',1)
     let inset=book?2.5:.65
     const tint=book?gradient(-w,0,w,H,'#0081b0','#00aeef','#008aad'):gradient(0,0,0,H,'#fff200',[.33,'#fff200'],[.33,'#ec008c'],[.66,'#ec008c'],[.66,'#00aeef'],'#008aba')
     rect(-w,inset,w*2,H-inset*2,tint,.6)
     for(let i=inset+.5;i<H-inset;i+=.95)rect(-w,i,w*2,.33,'#0a142e44')
     if(book&&right&&side<0)rect(-w,0,2*w,H,gradient(0,0,0,H,'#303135','#1b1c1e','#090a0d'),2,.4)
     if(book&&!right)rect(80*face,0,14*face,H,'#111',1)
   }
   if(abs(sin(o.ang))>.001)o.side(side*a,H,()=>edge(d,true))
   if(abs(cos(o.ang))>.001)o.front(face*d,H,()=>edge(a,false),face)
   o.top(H,()=>{
     const charcoal=gradient(-a,-d,a+rx*75,d,'#424448','#222326','#0c0d10')
     rect(-a,-d,2*a,2*d,charcoal,book?5:.8,.52)
     stroke([[-a+4,-d+.6],[a-4,-d+.6]],'#ffffff33',.7)
     if(book){
       rect(-a,-d,13,2*d,gradient(-a,0,-a+13,0,'#1113','#fff2','#fff0','#0006','#fff2'),3)
       rect(79,-d,17,2*d,'#0006')
       rect(80,-d,14,2*d,gradient(80,0,94,0,'#111','#323236','#111'),1,.45)
       for(let v=-d;v<d;v+=1.4)rect(81,v,12,.5,'#0006')
       c.save();c.strokeStyle='#ffffff40';c.lineWidth=.85;c.setLineDash([3,2]);c.beginPath();c.roundRect(-103,-140,206,280,6);c.stroke();c.restore()
       brand(-5,-6,94)
     }else brand(0,0,56)
   })
 }
 function pen(o){
   const [x,y]=o.pt(0,8,0),u=o.pt(0,8,1),v=o.pt(1,8,0)
   const a=Math.atan2(u[1]-y,u[0]-x),len=Math.hypot(u[0]-x,u[1]-y)
   c.save();c.translate(x,y);c.rotate(a);c.scale(len,1)
   let silver=gradient(0,-8,0,8,'#25272b','#ececee','#fff','#73767b','#16171a','#c3c5c8')
   rect(-117,-7,210,14,gradient(0,-7,0,7,'#0a0b0d','#55565b','#232429','#07080a','#101113'),5,.18)
   rect(-116,-7,5,14,silver,1)
   rect(-28,-7,7,14,silver,1);rect(-21,-7,3,14,'#ec008c')
   rect(-108,-8,68,4,silver,2)
   c.beginPath();c.moveTo(87,-7);c.lineTo(114,-1);c.lineTo(117,0);c.lineTo(114,1);c.lineTo(87,7);c.closePath();c.fillStyle=silver;c.fill()
   c.restore()
 }
 function render(){
   sa=sin(yaw);ca=cos(yaw);sp=sin(pitch);cp=cos(pitch)
   const pack=obj(-81,-119),cup=obj(148,-30),pad=obj(-120,106,-.08),cards=obj(148,160,.04),biro=obj(20,101,-.08)
   let objects=[[pack,bag,300,112,95],[cup,flask,108,108,75],[pad,o=>stationery(o,true),222,294,18],[cards,o=>stationery(o,false),168,94,20],[biro,pen,15,230,8]]
   // Fit the rotated assembly to the available area, including the bag handles.
   let points=[]
   for(const [o,draw,w,d] of objects){
    const h=o===cup?326:o===pack?282:30
    for(const i of [1,-1])for(const j of [1,-1]){
     points.push(o.pt(i*w/2,h,j*d/2),o.pt(i*w/2,0,j*d/2))
     if(o===pack)points.push(o.pt(i*35,363,j*d/2))
    }
   }
   let X=points.map(p=>p[0]),Y=points.map(p=>p[1]),dx=max(...X)-min(...X),dy=max(...Y)-min(...Y)
   scale=min(width/(dx+48),height/(dy+57))
   ox=width/2-scale*(max(...X)+min(...X))/2
   oy=height/2-scale*(max(...Y)+min(...Y))/2
   if(gpu)gpu(sa,ca,sp,cp,width,height,scale,ox,oy,rx,ry)
   else {
   c.setTransform(1,0,0,1,0,0);c.fillStyle='white';c.fillRect(0,0,width,height)
   c.setTransform(scale,0,0,scale,ox,oy)
   for(const [o,,w,d,s] of objects)floor(o,w,d,s)
   objects.sort((a,b)=>a[0].depth-b[0].depth)
   for(const [o,draw] of objects)draw(o)
   c.setTransform(1,0,0,1,0,0)
   // Feather the outer edge of cast shadows against the page.
   for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const i=x<0?width:0,j=y<0?height:0
    c.fillStyle=gradient(i,j,i+x*scale*22,j+y*scale*22,'white','#ffffff00')
    c.fillRect(0,0,width,height)
   }
   if(fallback)fallback.drawImage(sheet,0,0)
   }
   const pts=[pack.pt(102,212,cos(yaw)>0?56:-56),cup.pt(0,214,0),cards.pt(54,32,14),pad.pt(-65,26,75)]
   const shown=[],cw=canvas.clientWidth,ch=canvas.clientHeight,top=canvas.offsetTop
   marks.forEach((m,i)=>{
     let x=(pts[i][0]*scale+ox)/width*100,y=(pts[i][1]*scale+oy)/height*100
     const a=pts[i],mx=pack.pt(0,0,0)[0],offset=a[0]-mx
     let hidden=false
     if(i>0&&abs(offset)<150*abs(ca)+56*abs(sa)){
       const aDepth=pack.depth+min((150+offset*Math.sign(sa)*ca)/max(.001,abs(sa)),(56-offset*sa*Math.sign(ca))/max(.001,abs(ca)))
       let target=[pack.depth,cup.depth,cards.depth,pad.depth][i]
       if(aDepth>target+10&&a[1]<aDepth*sp&&a[1]>aDepth*sp-282*cp)hidden=true
     }
     const bx=cup.pt(0,0,0)[0],dz=abs(a[0]-bx)
     if(i!==1&&dz<53&&[pack.depth,0,cards.depth,pad.depth][i]<cup.depth&&a[1]<cup.depth*sp+20&&a[1]>cup.depth*sp-320*cp)hidden=true
     if(shown.some(p=>Math.hypot(p[0]-a[0],p[1]-a[1])*scale<39*width/cw))hidden=true
     if(!hidden)shown.push(a)
     m.hidden=hidden
     m.style.left=clamp(x,6,94)+'%';m.style.top=(top+ch*clamp(y,6,94)/100)+"px"
     m.classList.toggle('reverse',x>51)
     m.classList.toggle('low',y>60)
   })
 }
 function frame(){
  raf=0
  const dy=az+hover-yaw,dp=el+lift-pitch
  yaw+=dy*(down||lowMotion.matches?1:.17);pitch+=dp*(down||lowMotion.matches?1:.17)
  rx=(yaw-az)*2.2;ry=(pitch-el)*3.7;render()
  if(!down&&!lowMotion.matches&&abs(dy)+abs(dp)>.001)request()
 }
 function request(){if(!raf)raf=requestAnimationFrame(frame)}
 function resize(){
   const size=canvas.getBoundingClientRect(),ratio=min(2,max(gpu?1.32:1.65,devicePixelRatio))
   if(!size.width||!size.height)return
   width=canvas.width=Math.round(size.width*ratio);height=canvas.height=Math.round(size.height*ratio)
   if(!gpu){sheet.width=width;sheet.height=height}
   request()
 }
 function home(){az=init+tau*Math.round((yaw-init)/tau);el=tilt;hover=lift=0;request()}
 reset.onclick=home
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  dismiss(null);canvas.setPointerCapture(e.pointerId)
  down={x:e.clientX,y:e.clientY,a:yaw,b:pitch};hover=lift=0
 }
 canvas.onpointermove=e=>{
  if(!down||!e.isPrimary)return
  az=down.a+(e.clientX-down.x)*5.3/canvas.clientWidth
  el=clamp(down.b+(e.clientY-down.y)*1.55/canvas.clientHeight,.17,1.08)
  request()
 }
 canvas.onlostpointercapture=()=>{down=null}
 const hero=stage.closest('.hero')
 hero.addEventListener('pointermove',e=>{
  if(down||e.pointerType!=='mouse'||lowMotion.matches||!scene.classList.contains('selected')||scene.querySelector('[aria-expanded=true]')||e.target.closest('.spot'))return
  const b=canvas.getBoundingClientRect()
  const dx=clamp((e.clientX-b.left)/b.width*2-1,-1.36,1)
  const dy=clamp((e.clientY-b.top)/b.height*2-1,-1,1)
  hover=dx*.42;lift=clamp(dy*.219,.14-el,1.18-el)
  request()
 })
 hero.onpointerleave=()=>{hover=lift=0;request()}
 canvas.onkeydown=e=>{
  let keys={ArrowLeft:-.23,ArrowRight:.23,ArrowUp:.1,ArrowDown:-.1,Home:0}
  if(!(e.key in keys))return
  e.stopPropagation();e.preventDefault()
  if(e.key==='Home')home()
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')az+=keys[e.key]
  else el=clamp(el+keys[e.key],.17,1.08)
  request()
 }
 new ResizeObserver(resize).observe(canvas);resize()
}
if(stage)createStudio(stage)


function scrollStory(root){
 const stage=one('.story',root),tabs=all('.chapter',root),frames=all('.frame',root)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const limit=x=>Math.max(0,Math.min(x,1))
 const ease=x=>x*x*(3-2*x)
 const fields=all('.field',root),bar=one('.filmFoot b',root),counter=one('.filmFoot span',root)
 const parts=Object.fromEntries(all('[id]',root).map(n=>[n.id,n]))
 const move=(name,t)=>parts[name].setAttribute('transform',t)
 const fade=(name,x)=>parts[name].setAttribute('opacity',x)
 function draw(i,t){
  const part=(a,b)=>ease(limit((t-a)/(b-a)))
  switch(i){
   case 0:{
    const phase=part(.01,.74)
    fields.forEach((item,j)=>item.style.opacity=String(part(j*.16,j*.16+.18)))
    move('stylus',`translate(${408+phase*96} ${138+phase*220})`)
    break
   }
   case 1:{
    const z=part(.03,.64)
    move('designLogo',`translate(${(z-1)*69} ${(1-z)*33}) scale(${.45+.55*z})`)
    move('designPointer',`translate(${286+110*z} ${282+14*z})`)
    fade('selection',part(.42,.6)*(1-part(.72,.82)))
    fade('offer',part(.55,.82));break
   }
   case 2:{
    move('proof',`translate(320 212) rotate(${-8+5*part(0,.65)})`)
    const z=part(.14,.54)
    fade('approval',z)
    move('approval',`translate(485 312)scale(${1.8-z*.85+.05*part(.54,.62)})`)
    parts.checkMark.style.strokeDashoffset=1-part(.42,.69)
    fade('proofText',part(.48,.74));break
   }
   case 3:{
    const z=part(.01,.9),y=34+398*z
    parts.inkRect.setAttribute('height',y+12)
    move('press','translate(0 '+y+')')
    move('head','translate('+(320-190*Math.cos(5*Math.PI*z))+' 0)');break
   }
   case 4:{
    const load=part(.02,.37),close=part(.34,.7),end=part(.66,.88)
    move('stack','translate(0 '+(-96+load*96)+')')
    fade('stack',1-close)
    fade('lid',part(.32,.48));move('lid',`translate(0 ${-112+112*close})`)
    move('parcel',`translate(0 ${24-53*end})`)
    move('received',`translate(0 ${423-37*end})`);fade('received',end)
   }
  }
 }
 let index=-1,raf=0,previous=-1
 function range(){
  const box=root.getBoundingClientRect()
  return {start:box.top-parseFloat(getComputedStyle(stage).top),distance:Math.max(1,root.clientHeight-stage.offsetHeight)}
 }
 function tick(){
  raf=0
  const {start,distance}=range()
  let p=.13+4.84*limit(-start/distance)
  const i=Math.min(4,Math.floor(p))
  if(i!==index){
   tabs.forEach((b,j)=>{
     if(j===i)b.setAttribute('aria-current','step')
     else b.removeAttribute('aria-current')
     b.classList.toggle('done',j<i)
     frames[j].style.opacity=j===i?1:0
     frames[j].setAttribute('aria-hidden',String(j!==i))
   })
   counter.textContent='0'+(i+1)
   index=i
  }
  if(p===previous)return
  bar.style.transform='scaleX('+Math.min(1,(p+.12)/5)+')'
  previous=p
  draw(i,reduced.matches?.97:p-i)
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(tick)}
 function jump(i){
  const {start,distance}=range()
  window.scrollTo({top:window.scrollY+start+distance*((i+.89-.13)/4.84),behavior:reduced.matches?'instant':'smooth'})
 }
 tabs.forEach((b,i)=>{
  b.onclick=()=>jump(i)
  b.onkeydown=e=>{
    let j=({ArrowDown:i+1,ArrowRight:i+1,ArrowUp:i-1,ArrowLeft:i-1,Home:0,End:4})[e.key]
    if(j===undefined)return
    e.preventDefault();j=Math.max(0,Math.min(4,j));tabs[j].focus({preventScroll:true});jump(j)
  }
 })
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',schedule)
 reduced.addEventListener('change',()=>{previous=-1;schedule()})
 new ResizeObserver(schedule).observe(root)
 tick()
}
if(one('#surec'))scrollStory(one('#surec'))


;(()=>{
const hosted=false
const icons={
 cube:'M12 2 2.8 7.2v9.6L12 22l9.2-5.2V7.2L12 2ZM3 7.2l9 5 9-5M12 12.2V22M7.5 4.6l9.1 5.1',
 bag:'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 1 1 8 0v3',
 x:'m6 6 12 12M6 18 18 6',plus:'M5 12h14M12 5v14',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 upload:'M12 15V3M6 9l6-6 6 6M4 15v5h16v-5',save:'M12 3v12M6 9l6 6 6-6M4 15v5h16v-5',reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7',
 arrow:'M4 12h16m-6-6 6 6-6 6',edit:'M4 16 17 3l4 4-13 13-5 1 1-5Zm11-11 4 4',
 turn:'M3 12c0-5 18-5 18 0s-18 5-18 0m3-3-3 3-2-4'
}
const ico=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[n]+'"/></svg>'
const paints=[['Siyah','#252629'],['Beyaz','#fafafa'],['Camgöbeği','#00aeef'],['Macenta','#ec008c'],['Sarı','#fff200']]
const models=['Termos','Kupa','Kartvizit','Tişört']
const groups=['Matbaa ve Kurumsal Baskı','Promosyon Ürünleri','Lazer Markalama','Dijital Baskı','Tekstil Baskı','Açık Hava Reklamcılığı','Grafik Tasarım']
const catalog=Object.entries(serviceItems).flatMap(([s,items],i)=>items.map(p=>({p,s,group:groups[i]})))
const options=groups.map(g=>'<optgroup label="'+g+'">'+catalog.map((it,i)=>it.group===g?'<option value="'+i+'">'+it.p+' · '+g+'</option>':'').join('')+'</optgroup>').join('')
const bar=one('.bar'),tools=document.createElement('div')
tools.className='tt-tools'
tools.innerHTML=`<button class="tt-start" aria-label="3D Logo Simülatörü" title="3D Logo Simülatörü">${ico('cube')}<span>3D<b> Stüdyo</b></span></button><button class="tt-basket" title="Teklif sepeti">${ico('bag')}<span>0</span></button>`
one('nav',bar).after(tools)
const modal=document.createElement('dialog')
modal.className='tt';modal.setAttribute('aria-label','3D Logo Simülatörü ve Teklif Sepeti')
document.body.append(modal)
const $=q=>one(q,modal),$$=q=>all(q,modal)
modal.innerHTML=`<div class="tt-top">
<button id="tt-design">${ico('cube')}<span>3D <b>Logo </b>Simülatörü</span></button>
<button id="tt-cart">${ico('bag')}<span>Teklif Sepeti</span> <em>0</em></button>
<button id="tt-close" aria-label="Pencereyi kapat">${ico('x')}</button></div>
<div class="tt-work">
<div class="tt-scene">
 <div class="tt-pick">${models.map(n=>'<button type="button">'+n+'</button>').join('')}</div>
 <canvas id="tt-canvas" width="1100" height="1000" tabindex="0" aria-label="3D ürün. Döndürmek için sürükleyin veya yön tuşlarını kullanın."></canvas>
 <div class="tt-view">${ico('turn')} Sürükleyerek döndürün<button title="Açıyı sıfırla" aria-label="Açıyı sıfırla" id="tt-reset">${ico('reset')}</button><button title="Önizlemeyi indir" aria-label="Önizlemeyi indir" id="tt-save">${ico('save')}</button></div>
</div>
<div class="tt-controls">
 <div class="tt-kicker">TINTETRA &nbsp; / &nbsp; 3D STÜDYO</div>
 <h2>Logonuzu deneyin<span>.</span></h2>
 <input id="tt-file" type="file" hidden accept="image/png,image/jpeg,image/webp">
 <button id="tt-upload">${ico('upload')}<span>Logo yükle<small>PNG, JPG veya WebP · En fazla 5 MB</small></span></button>
 <div class="tt-file-actions"><span>Örnek TINTETRA amblemi</span><button id="tt-clear" hidden>Kaldır</button></div>
 <div class="tt-label">Ürün rengi <output></output></div>
 <div class="tt-paints">${paints.map(([name,hex])=>'<button title="'+name+'" aria-label="'+name+'" style="--paint:'+hex+'"></button>').join('')}</div>
 ${[['size','Logo boyutu',10],['x','Yatay konum',-100],['y','Dikey konum',-100]].map(([k,n,lo])=>'<label class="tt-slider">'+n+'<input type="range" data-k="'+k+'" min="'+lo+'" max="100"><output></output></label>').join('')}
 <div class="tt-row"><label>Adet<input id="tt-qty" type="number" min="1" max="999999" value="1" required></label><button class="btn" id="tt-add">${ico('bag')}<span>Sepete ekle</span></button></div>
 <small>Temsili önizlemedir. Baskı ölçüleri üretim öncesinde netleşir.</small>
</div></div>
<div class="tt-list" hidden>
<div class="tt-heading"><h2>Teklif sepeti<span>.</span></h2><button id="tt-empty">Sepeti boşalt</button></div>
<div id="tt-confirm" hidden>Tüm ürünler ve tasarımlar silinsin mi? <button id="tt-yes">Evet, sil</button> <button id="tt-no">Vazgeç</button></div>
<div class="tt-row tt-catalog"><label>Katalogdan ürün ekle<select id="tt-product"><option value="">Ürün seçin</option>${options}</select></label><label>Adet<input id="tt-count" type="number" min="1" max="999999" required value="1"></label><button class="btn" id="tt-quick">${ico('plus')} Ekle</button></div>
<div id="tt-lines"></div>
<div id="tt-summary">
<div class="tt-heading"><strong id="tt-total"></strong><button id="tt-sheet">${ico('save')} Tasarımları indir</button></div>
<form id="tt-send">
<label>Proje notu <small>(isteğe bağlı)</small><textarea maxlength="480" rows="2" placeholder="Ölçü, teslim tarihi veya özel istekleriniz…"></textarea></label>
${hosted?`<div class="tt-contact"><label>Ad soyad<input name="0" maxlength="150" autocomplete="name" required></label><label>Firma (isteğe bağlı)<input name="1" maxlength="150" autocomplete="organization"></label><label>Telefon<input type="tel" name="2" autocomplete="tel" minlength="10" maxlength="25" required></label><label>E-posta<input type="email" autocomplete="email" name="3" maxlength="200" required></label></div>`:''}
<p id="tt-hint"></p>
<div class="tt-submit"><button type="button" class="btn ghost" id="tt-copy">Listeyi kopyala</button><button type="submit" class="btn">${hosted?'Teklif talebini gönder':'WhatsApp’ta devam et'} ${ico('arrow')}</button></div>
</form></div></div>
<div id="tt-message" role="status" aria-live="polite"></div>`
const stage=$('#tt-canvas'),qty=$('#tt-qty'),file=$('#tt-file'),list=$('#tt-lines'),send=$('#tt-send'),notice=$('#tt-message')
let job={p:'Termos',s:'promosyon',size:62,color:0,x:0,y:0,art:'',name:''},img=null,editing=null,angle=0,tilt=.16,drag,frame=0,busy=false,reading=false
let bag=[],memoryOnly=false,mode='design',revision=0
const key='tintetra.cart.v1'
const labels=it=>catalog.find(k=>k.p===it.p&&k.s===it.s)
const valid=n=>Number.isInteger(n)&&n>=1&&n<=999999
const designed=it=>Number.isInteger(it.color)
function validLine(it){
 return it&&labels(it)&&valid(it.qty)&&typeof it.id==='string'&&(!designed(it)||(models.includes(it.p)&&paints[it.color]&&Number.isInteger(it.size)&&it.size>=10&&it.size<=100&&[it.x,it.y].every(v=>Number.isInteger(v)&&Math.abs(v)<=100)&&typeof it.art==='string'&&(!it.art||/^data:image\/(webp|png);base64,[A-Za-z0-9+/=]+$/.test(it.art))&&typeof it.name==='string'))
}
function load(){
 try{const data=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(data)){
  for(const [i,t] of data.entries())if(Number.isInteger(t?.sameLogo)&&t.sameLogo<i&&t.sameLogo>=0){
   t.art=data[t.sameLogo]?.art
   delete t.sameLogo
  }
  bag=data.filter(validLine).slice(0,20)
 }}
 catch{memoryOnly=true}
}
let timer,blobUrl
function inform(message=''){
 clearTimeout(timer)
 if(message&&!busy&&!memoryOnly)timer=setTimeout(()=>{notice.textContent=''},5500)
 notice.textContent=message+(memoryOnly?' Sepet yalnızca açık sayfada tutuluyor.':'')
}
function badge(){
 one('.tt-basket span').textContent=$('#tt-cart em').textContent=bag.length
 one('.tt-basket').setAttribute('aria-label','Teklif sepeti, '+bag.length+' ürün')
}
function persist(){
 try{
  const saved=bag.map((t,i)=>{
   const j=t.art?bag.findIndex(v=>v.art===t.art):i
   return j<i?{...t,art:'',sameLogo:j}:t
  })
  localStorage.setItem(key,JSON.stringify(saved));memoryOnly=false
 }
 catch{memoryOnly=true;try{localStorage.removeItem(key)}catch{}}
 badge();inform()
}
load();badge()
window.addEventListener('storage',e=>{if(e.key===key&&!busy){load();badge();if(mode==='cart')drawList()}})
window.addEventListener('pageshow',()=>{if(!memoryOnly){load();badge();if(mode==='cart')drawList()}})
function angles(p){return p==='Kartvizit'?[-.22,1.04]:p==='Kupa'?[.1,.23]:p==='Tişört'?[.08,.04]:[0,.16]}
function draw(){
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;renderProduct(stage,job,img,angle,tilt)})
}
function reset(){
 ;[angle,tilt]=angles(job.p);draw()
}
function sync(){
 $$('.tt-pick button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===job.p)))
 $$('.tt-paints button').forEach((b,i)=>b.setAttribute('aria-pressed',String(job.color===i)))
 $('.tt-label output').textContent=paints[job.color][0]
 $$('.tt-slider input').forEach(b=>{b.value=job[b.dataset.k];b.nextElementSibling.textContent=b.value+'%'})
 $('.tt-file-actions span').textContent=job.name||'Örnek TINTETRA amblemi'
 $('#tt-clear').hidden=!job.art
 $('#tt-add span').textContent=editing?'Güncelle':'Sepete ekle'
 $('#tt-add').disabled=reading
 draw()
}
function product(p){
 job.p=p;job.s=catalog.find(t=>t.p===p).s;job.color=p==='Kupa'?1:0
 job.x=job.y=0;qty.value=p==='Kartvizit'?500:1;editing=null
 reset();sync()
}
function show(view){
 if(busy)return
 closeAll();mode=view;inform()
 const cart=view==='cart'
 $('.tt-work').hidden=cart;$('.tt-list').hidden=!cart;$('#tt-confirm').hidden=true
 $('#tt-design').setAttribute('aria-pressed',String(!cart));$('#tt-cart').setAttribute('aria-pressed',String(cart))
 modal.classList.toggle('tt-narrow',cart)
 if(cart)drawList();else sync()
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.onclose=()=>{
 if(['#3d-studyo','#teklif-sepeti'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search)
 if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null}}
one('.tt-start').onclick=()=>show('design')
one('.tt-basket').onclick=()=>show('cart')
$('#tt-design').onclick=()=>show('design')
$('#tt-cart').onclick=()=>show('cart')
$('#tt-close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
$$('.tt-pick button').forEach(b=>b.onclick=()=>{if(!reading)product(b.textContent)})
$$('.tt-paints button').forEach((b,i)=>b.onclick=()=>{job.color=i;sync()})
$$('.tt-slider input').forEach(b=>b.oninput=()=>{job[b.dataset.k]=+b.value;sync()})
$('#tt-reset').onclick=reset
function rotate(a,b){
 angle=a;tilt=Math.max(.015,Math.min(job.p==='Kartvizit'?1.54:job.p==='Tişört'?.35:.69,b));draw()
}
stage.onpointerdown=e=>{if(e.button||!e.isPrimary)return;stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,tilt]}
stage.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 rotate(drag[2]+(e.clientX-drag[0])*6/stage.clientWidth,drag[3]+(e.clientY-drag[1])*2/stage.clientHeight)
}
stage.onlostpointercapture=()=>drag=null
stage.onkeydown=e=>{
 const dir={ArrowRight:[.18,0],ArrowLeft:[-.18,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key]
 if(dir){e.preventDefault();rotate(angle+dir[0],tilt+dir[1])}
 if(e.key==='Home'){e.preventDefault();reset()}
}
async function imageFrom(url){
 if(!url)return null
 const v=new Image();v.src=url;await v.decode();return v
}
$('#tt-upload').onclick=()=>file.click()
$('#tt-upload').ondragover=e=>e.preventDefault()
$('#tt-upload').ondrop=e=>{e.preventDefault();upload(e.dataTransfer.files[0])}
file.onchange=()=>{let f=file.files[0];file.value='';upload(f)}
async function upload(f){
 if(!f)return
 if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>5242880)return inform('En fazla 5 MB boyutunda PNG, JPG veya WebP seçin.')
 let id=++revision,url=URL.createObjectURL(f);reading=true;sync();inform('Logo hazırlanıyor…')
 try{
  const original=await imageFrom(url)
  if(id!==revision)return
  const k=Math.min(1,720/Math.max(original.width,original.height)),v=surface(Math.max(1,Math.round(original.width*k)),Math.max(1,Math.round(original.height*k)))
  v.getContext('2d').drawImage(original,0,0,v.width,v.height)
  job.art=v.toDataURL('image/webp',.92);job.name=f.name.slice(0,120);img=v;reset();inform()
 }catch{if(id===revision)inform('Görsel açılamadı. Başka bir logo deneyin.')}
 finally{URL.revokeObjectURL(url);if(id===revision){reading=false;sync()}}
}
$('#tt-clear').onclick=()=>{revision++;reading=false;job.art=job.name='';img=null;sync();inform()}
function download(canvas,filename){
 canvas.toBlob(blob=>{
  if(!blob){inform('Görsel kaydedilemedi. Tekrar deneyin.');return}
  if(blobUrl)URL.revokeObjectURL(blobUrl)
  blobUrl=URL.createObjectURL(blob)
  const link=document.createElement('a');link.href=blobUrl;link.download=filename+'.png'
  link.textContent='PNG dosyasını kaydet'
  inform('Görsel hazır. ');notice.append(link);link.click()
 },'image/png')
}
$('#tt-save').onclick=()=>{renderProduct(stage,job,img,angle,tilt);download(stage,'TINTETRA-'+job.p)}
function add(it){
 const prior=it.id?bag.find(t=>t.id===it.id):bag.find(t=>!designed(t)&&!designed(it)&&t.p===it.p&&t.s===it.s)
 if(!prior&&bag.length>=20){show('cart');inform('Sepette en fazla 20 ürün satırı olabilir.');return}
 if(prior&&!it.id&&!valid(it.qty+prior.qty)){inform('Bu ürün için toplam adet 999999 değerini geçemez.');return}
 if(prior){if(it.id)Object.assign(prior,it);else prior.qty+=it.qty}
 else bag.push({...it,id:Date.now().toString(36)+Math.random().toString(36).slice(2)})
 editing=null;persist();show('cart');inform(it.p+(it.id?' güncellendi.':' sepete eklendi.'))
}
$('#tt-add').onclick=()=>{if(!reading&&qty.reportValidity())add({...job,qty:+qty.value,id:editing})}
$('#tt-quick').onclick=()=>{
 const sel=$('#tt-product'),v=$('#tt-count')
 if(!sel.value){inform('Önce katalogdan bir ürün seçin.');sel.focus();return}
 if(!v.reportValidity())return
 const {p,s}=catalog[+sel.value];add({p,s,qty:+v.value});sel.value='';v.value=1
}
for(const link of all('.chips a')){
 const u=new URL(link.href),p=u.searchParams.get('p'),s=u.searchParams.get('h')
 if(!labels({p,s}))continue
 const addBtn=document.createElement('button'),group=document.createElement('span')
 group.className='tt-chip';link.querySelector('svg')?.remove()
 addBtn.type='button';addBtn.innerHTML=ico('plus');addBtn.title='Teklif sepetine ekle';addBtn.setAttribute('aria-label',p+' · '+labels({p,s}).group+' · Sepete ekle')
 link.replaceWith(group);group.append(link,addBtn);addBtn.onclick=()=>add({p,s,qty:1})
}
const catalogSearch=one('.search')
if(catalogSearch||one('.options .chips')){
 const info=document.createElement('div')
 info.className='tt-tip'
 info.innerHTML=`<span>Ürünleri <b>+</b> ile tek teklifte toplayın.</span><button>${ico('cube')} Logonuzu 3D deneyin ${ico('arrow')}</button>`
 ;(catalogSearch||one('.options .chips')).before(info)
 one('button',info).onclick=()=>show('design')
}
const param=new URLSearchParams(location.search),currentProduct=param.get('p'),service=param.get('h')
if(form&&labels({p:currentProduct,s:service})){
 const more=document.createElement('div');more.className='tt-tip'
 more.innerHTML='<button type="button">'+ico('bag')+' Teklif sepetine ekle</button>'
 one('button',more).onclick=()=>add({p:currentProduct,s:service,qty:1})
 if(models.includes(currentProduct)){
  const tryIt=document.createElement('button');tryIt.type='button';tryIt.innerHTML=ico('cube')+' 3D dene'
  tryIt.onclick=()=>{product(currentProduct);job.s=service;show('design')};more.append(tryIt)
 }
 one('h2',form).after(more)
}
function total(){
 $('#tt-total').textContent=bag.length+' ürün satırı · '+bag.reduce((n,t)=>n+t.qty,0).toLocaleString('tr')+' adet'
}
async function edit(it){
 if(reading)return
 const id=++revision
 try{
  const v=await imageFrom(it.art)
  if(id!==revision)return
  product(it.p);job.s=it.s;editing=it.id;qty.value=it.qty
  if(designed(it)){
   for(let k of ['x','y','color','size','name','art'])job[k]=it[k]
   img=v
  }else{job.art=job.name='';img=null}
  show('design');reset()
 }catch{inform('Kayıtlı tasarım açılamadı.')}
}
function drawList(){
 list.replaceChildren()
 $('#tt-summary').hidden=$('#tt-empty').hidden=!bag.length
 const designs=bag.some(designed)
 $('#tt-sheet').hidden=!designs
 $('#tt-hint').textContent=hosted?(designs?'Tasarım önizlemeleri talebinize eklenir. Orijinal logo dosyası gönderilmez.':'Tüm ürünler tek teklif talebinde iletilir.'):(designs?'WhatsApp yalnızca metni açar. Tasarımları indirip görseli sohbete siz ekleyin.':'WhatsApp’ta hazırlanan mesajı kontrol edip gönderin.')
 if(!bag.length){
  list.innerHTML='<div class="tt-blank">'+ico('bag')+'<h3>Sepetiniz boş</h3><p>Katalogdan seçim yapın veya logonuzu bir ürün üzerinde deneyin.</p><button class="btn ghost">3D stüdyoyu aç</button></div>'
  one('button',list).onclick=()=>show('design')
 }
 bag.forEach(it=>{
  const row=document.createElement('div');row.className='tt-item'
  const can=models.includes(it.p)
  row.innerHTML=`<div class="tt-thumb"></div><div class="tt-line"><strong>${it.p}</strong><small>${labels(it).group}</small><small class="tt-desc"></small>${can?'<button>'+ico('edit')+(designed(it)?'Tasarımı düzenle':'3D dene')+'</button>':''}</div>
  <div class="tt-num"><button aria-label="${it.p} azalt">−</button><input type="number" min="1" max="999999" aria-label="${it.p} adedi" value="${it.qty}" required><button aria-label="${it.p} artır">+</button></div>
  <button class="tt-remove" aria-label="${it.p} ürününü sil">${ico('trash')}</button>`
  const thumb=one('.tt-thumb',row)
  if(designed(it)){
   const thumbCanvas=surface(280,260);thumb.append(thumbCanvas)
   imageFrom(it.art).then(v=>renderProduct(thumbCanvas,it,v,...angles(it.p))).catch(()=>{thumb.textContent='—'})
   one('.tt-desc',row).textContent=paints[it.color][0]+' · '+(it.name||'Örnek logo')
  }else thumb.innerHTML=ico('bag')
  if(can)one('.tt-line button',row).onclick=()=>edit(it)
  const input=one('input',row)
  function change(v){
   if(!valid(v)){input.value=it.qty;inform('Adet 1 ile 999999 arasında tam sayı olmalı.');return}
   it.qty=v;input.value=it.qty;persist();total()
  }
  const [minus,plus]=all('.tt-num button',row)
  minus.onclick=()=>change(Math.max(1,it.qty-1));plus.onclick=()=>change(Math.min(999999,it.qty+1))
  input.onchange=()=>change(+input.value)
  one('.tt-remove',row).onclick=()=>{
   if(editing===it.id)editing=null
   bag=bag.filter(t=>t!==it);persist();drawList()
  }
  list.append(row)
 })
 total()
}
$('#tt-empty').onclick=()=>{$('#tt-confirm').hidden=false}
$('#tt-no').onclick=()=>{$('#tt-confirm').hidden=true}
$('#tt-yes').onclick=()=>{bag=[];editing=null;persist();show('cart')}
async function proof(){
 const rows=bag.filter(designed)
 const canvas=surface(1100,110+Math.ceil(rows.length/2)*538),c=canvas.getContext('2d')
 c.fillStyle='white';c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#141414';c.font='bold 29px sans-serif'
 c.fillText('TINTETRA   /   Tasarım önizlemeleri',36,60)
 paints.slice(2).concat([paints[0]]).forEach((p,i)=>{c.fillStyle=p[1];c.fillRect(872+i*48,36,48,22)})
 for(const [i,t] of rows.entries()){
  const x=36+(i%2)*528,y=96+Math.floor(i/2)*538
  const art=surface(820,710);renderProduct(art,t,await imageFrom(t.art),...angles(t.p))
  c.drawImage(art,x,y,500,433);c.fillStyle='#141414';c.font='bold 23px sans-serif'
  c.fillText((bag.indexOf(t)+1)+'. '+t.p+' · '+paints[t.color][0]+' · '+t.qty+' adet',x,y+468,490)
  c.font='19px sans-serif';c.fillStyle='#454955';c.fillText(labels(t).group+' / '+(t.art?'Özel logo':'Örnek logo'),x,y+498,495)
 }
 return canvas
}
$('#tt-sheet').onclick=async()=>{try{download(await proof(),'TINTETRA-Sepet')}catch{inform('Önizleme dosyası hazırlanamadı. Tekrar deneyin.')}}
function rowsText(){
 return bag.map((t,i)=>(i+1)+'. '+t.p+' ('+labels(t).group+') × '+t.qty+(designed(t)?' • '+paints[t.color][0]+' • '+(t.art?'Özel logo':'Örnek logo')+' • %'+t.size+' / X '+t.x+' / Y '+t.y:'')).join('\n')
}
const note=one('textarea',send)
function message(){return ['Merhaba TINTETRA, aşağıdaki ürünler için teklif almak istiyorum.',rowsText(),note.value.trim()].filter(Boolean).join('\n\n')}
$('#tt-copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(message());inform('Teklif listesi kopyalandı.')}
 catch{const t=document.createElement('textarea');t.value=message();send.append(t);t.select()
 try{if(document.execCommand('copy')){t.remove();inform('Liste kopyalandı.')}else inform('Seçili listeyi kopyalayın.')}catch{inform('Seçili listeyi kopyalayın.')}}
}
send.onsubmit=async e=>{
 e.preventDefault()
 if(!bag.length||busy)return
 if(!hosted){
  const u=new URL('https://wa.me/905385926467');u.searchParams.set('text',message());location.assign(u.href);return
 }
 const data=new FormData(send)
 data.set('h',bag[0].s);data.set('5',rowsText());data.set('6',note.value.trim())
 if(!String(data.get('0')).trim()||!String(data.get('2')).trim())return inform('Ad soyad ve telefon alanlarını kontrol edin.')
 busy=true;$('.tt-list').inert=true;inform('Talebiniz hazırlanıyor…')
 try{
  if(bag.some(designed)){
   const sheet=await proof(),file=await new Promise(ok=>sheet.toBlob(ok,'image/jpeg',.89))
   if(!file||file.size>5242880)throw Error()
   data.set('7',file,'TINTETRA-Tasarimlar.jpg')
  }
  const response=await fetch('/iletisim',{method:'POST',body:data})
  if(!response.ok||await response.text()!=='OK')throw Error()
  bag=[];editing=null;persist();drawList();send.reset();inform('Teklif talebiniz kaydedildi. Teşekkürler.')
 }catch{inform('Talep kaydedilemedi. Sepetiniz korunuyor. Lütfen tekrar deneyin.')}
 finally{busy=false;$('.tt-list').inert=false}
}
// Orthographic camera and parametric print surfaces. Angles in radians.
function surface(w,h){
 const v=document.createElement('canvas');v.width=w;v.height=h;return v
}
const noise=surface(180,180),nc=noise.getContext('2d'),np=nc.createImageData(180,180)
for(let j=0;j<np.data.length;j+=4){let v=Math.random()<.5?255:0;np.data.set([v,v,v,Math.random()*33],j)}
nc.putImageData(np,0,0)
function renderProduct(canvas,job,image,yaw=0,pitch=.16){
 const c=canvas.getContext('2d'),{sin,cos,PI,abs,max,min}=Math
 const sa=sin(yaw),ca=cos(yaw),sp=sin(pitch),cp=cos(pitch),kind=job.p
 const mug=kind==='Kupa',paper=kind==='Kartvizit',tee=kind==='Tişört'
 const base=paints[job.color][1],white=job.color===1
 const pt=(x,y,z)=>[ca*x+sa*z,cp*y+sp*(ca*z-sa*x)]
 const texture=c.createPattern(noise,'repeat')
 function grad(x,y,u,v,...stops){
  const g=c.createLinearGradient(x,y,u,v)
  stops.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(stops.length-1),s))
  return g
 }
 function paint(fill,grain=0){
  c.fillStyle=fill;c.fill()
  if(grain){c.save();c.globalAlpha=grain;c.fillStyle=texture;c.fill();c.restore()}
 }
 function ellipse(x,y,w,h,f){
  c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);paint(f)
 }
 function box(x,y,w,h,r,f,grain){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(f,grain)
 }
 function path(d,f,width=0){
  let p=new Path2D(d)
  if(width){c.strokeStyle=f;c.lineWidth=width;c.stroke(p)}
  else{c.fillStyle=f;c.fill(p)}
 }
 function plane(o,a,b,draw){
  c.save();c.transform(a[0]-o[0],a[1]-o[1],b[0]-o[0],b[1]-o[1],...o);draw();c.restore()
 }
 function logo(w,h){
  let art=image,ratio=1
  if(!art){
   art=surface(410,353)
   const ac=art.getContext('2d')
   const paths=['M0 97L73 0H249L134 97Z','M249 0H410L342 97H249Z','M134 97L249 0V125L134 219Z','M134 218L249 124V272L134 353Z']
   paths.forEach((p,i)=>{ac.fillStyle=['#00aeef','#ec008c','#fff200',white?'#141414':'#fff'][i];ac.fill(new Path2D(p))})
  }
  ratio=art.width/art.height
  const k=job.size/100,xw=min(w,h*ratio)*k,yh=xw/ratio
  return {art,xw,yh,x:(w-xw)*job.x/200-xw/2,y:(h-yh)*job.y/200-yh/2}
 }
 function flat(w,h){
  const {art,xw,yh,x,y}=logo(w,h)
  c.drawImage(art,x,y,xw,yh)
 }
 const W=canvas.width,H=canvas.height
 c.setTransform(1,0,0,1,0,0)
 const bg=c.createRadialGradient(W*.38,H*.32,0,W*.5,H*.35,W*.74)
 bg.addColorStop(0,'#ffffff');bg.addColorStop(.75,'#eff1f5');bg.addColorStop(1,'#e3e7ee')
 c.fillStyle=bg;c.fillRect(0,0,W,H)
 const scale=min(W/800,H/740)
 c.setTransform(scale,0,0,scale,W/2,H*.49)
 function shadow(x,y,w,h,alpha){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(14,21,36,'+alpha+')');g.addColorStop(1,'rgba(14,21,36,0)')
  ellipse(0,0,1,1,g);c.restore()
 }
 if(paper){
  const a=286,b=166,th=66
  shadow(25,75,395,215,.17)
  const side=sa>0?-a:a,front=ca>0?b:-b
  function end(w,shade){
   box(-w,0,2*w,th,0,white?'#fefefe':'#31333a')
   for(let i=0;i<th;i+=1.9){
    box(-w,i,2*w,1,0,'#0003')
    box(-w,i+1,2*w,.45,0,'#ffffff66')
   }
   box(-w,0,2*w,th,0,shade)
  }
  if(abs(sa)>.001)plane(pt(side,-33,0),pt(side,-33,1),pt(side,-32,0),()=>end(b,'#17172244'))
  if(abs(ca)>.001)plane(pt(0,-33,front),pt(1,-33,front),pt(0,-32,front),()=>end(a,grad(-a,0,a,0,'#14141408','#14141433')))
  plane(pt(0,-33,0),pt(1,-33,0),pt(0,-33,1),()=>{
   box(-a,-b,2*a,b*2,2,base,.56)
   flat(503,273)
   box(-a,-b,2*a,b*2,2,grad(-a,-b,a,b,'#ffffff25','#fff0','#0002'),.17)
   box(-a,-b,2*a,1,0,'#fff6')
  })
  return
 }
 if(tee){
  shadow(10,302,280,38,.15)
  const outline='M-71 -270 Q-33 -246 0 -249 Q38 -245 71 -270 L181 -233 Q211 -219 237 -190 L313 -69 L209 -13 L170 -82 Q159 18 170 128 L178 262 Q130 273 67 269 T-64 271 Q-130 276 -177 262 L-168 104 Q-160 21 -170 -82 L-211 -13 L-313 -69 L-237 -190 Q-209 -218 -181 -233 Z'
  const body=new Path2D(outline)
  const slit='M-71 -269 C-54 -176 52 -176 71 -269 Q0 -240 -71 -269'
  const sign=ca<0?-1:1
  // Back, gusset and front are at different depths.
  for(let z=-17;z<16;z+=2)plane(pt(0,0,z*sign),pt(1,0,z*sign),pt(0,1,z*sign),()=>{
   path(outline,base);path(outline,'#12121844')
  })
  if(abs(ca)<.001)return
  plane(pt(0,0,17*sign),pt(1,0,17*sign),pt(0,1,17*sign),()=>{
   c.clip(body);c.fillStyle=base;c.fill(body)
   if(ca>0){
    c.save();c.translate(0,-41);flat(260,248);c.restore()
   }
   const sh=grad(-316,0,315,0,'#03061133','#ffffff12','#17141b52','#ffffff21','#0001','#fff1','#fff0','#0002','#0006','#fff1','#0003')
   c.fillStyle=sh;c.fill(body)
   for(let k of [-1,1]){
    c.save();c.scale(k,1)
    path('M175 -236 Q119 -185 169 -82','#0004',3.5)
    path('M178 -236 Q122 -185 172 -82','#fff3',1.2)
    path('M199 -32 L302 -87','#0005',2)
    path('M200 -35 L301 -90','#fff3',1.5)
    for(let [x,y,rot,len,thick] of [[166,-101,.8,144,12],[170,-98,-.54,120,18],[151,179,.2,147,17],[101,248,-.13,95,11],[206,-160,.57,116,12],[222,-83,.8,70,7],[148,-214,-.52,96,12],[135,128,.23,104,7]]){
     c.save();c.translate(x,y);c.rotate(rot);c.scale(thick,len)
     const g=c.createRadialGradient(0,0,0,0,0,1)
     g.addColorStop(0,'#0004');g.addColorStop(1,'#0000')
     ellipse(0,0,1,1,g);c.translate(-.85,0)
     const r=c.createRadialGradient(0,0,0,0,0,1)
     r.addColorStop(0,'#ffffff1c');r.addColorStop(1,'#fff0');ellipse(0,0,1,1,r);c.restore()
    }
    c.restore()
   }
   path('M-185 241 Q0 260 185 241','#0004',2);path('M-185 244 Q0 263 185 244','#fff3',1.5)
   if(ca>0){
    path(slit,base);path(slit,'#0007')
    box(-17,-247,34,20,2,'#e6e6e6')
    path('M-72 -267 C-55 -176 53 -176 72 -267','#0006',17)
    path('M-72 -268 C-55 -177 53 -177 72 -268',base,13)
    path('M-78 -268 C-58 -168 58 -168 78 -268','#ffffff33',1.4)
   }
   c.globalAlpha=.6;c.fillStyle=texture;c.fill(body)
  })
  return
 }
 const r=mug?177:106,bt=mug?190:293,top=mug?-195:-177
 c.translate(mug?-ca*53:0,0)
 shadow(51,bt*cp+8,r*2.5,57,.19);shadow(0,bt*cp+4,r*1.24,r*sp+16,.45)
 function handle(){
  // Swept ceramic tube, behind or in front as the cup turns.
  const pts=[]
  for(let j=0;j<=88;j++){
    const u=j/88,v=1-u
    pts.push(pt(157+497*u*v,-119*v*v*v-554*v*v*u+84*v*u*u+119*u*u*u,0))
  }
  const p=new Path2D();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y))
  c.lineCap='round';c.strokeStyle=base;c.lineWidth=48;c.stroke(p)
  c.save();c.lineJoin='round'
  c.strokeStyle='#0005';c.lineWidth=48;c.stroke(p)
  for(let i=0;i<21;i++){
   c.save();c.translate(-i*.38,-i*.41)
   c.strokeStyle=white?'rgba(255,255,255,.12)':'rgba(255,255,255,.038)'
   c.lineWidth=47-i*2.05;c.stroke(p);c.restore()
  }
  c.restore()
 }
 if(mug&&sa>=0)handle()
 function tube(t,b,r,f,rough=0){
   c.beginPath();c.ellipse(0,b*cp,r,r*sp,0,0,PI);c.ellipse(0,t*cp,r,r*sp,0,PI,2*PI);c.closePath();paint(f,rough)
 }
 const brushed=grad(-r,0,r,0,'#303136','#babec4','#fff','#9698a1','#36383e','#77787b','#eee','#5a6066','#17181c')
 const shade=grad(-r,0,r,0,'#0004',[.07,'#fff1'],[.22,'#fff4'],[.35,'#fff1'],[.56,'#0001'],[.81,'#0006'],[.94,'#0004'],'#fff2')
 tube(bt-26,bt,r-7,mug?'#a9aab0':brushed)
 tube(top,bt-5,r,base,mug?0:.32)
 // Slice the print in UV space, hide the back hemisphere and wrap the visible strips.
 const {art,xw,yh,x,y}=logo(mug?350:218,mug?287:286)
 const steps=Math.ceil(xw*scale*1.6)
 for(let i=0;i<steps;i++){
  const a=yaw+(x+i*xw/steps)/r,b=a+xw/steps/r
  if(cos(a)<=0)continue
  const dx=r*sin(a),dw=r*sin(b)-dx
  if(dw<=0)continue
  c.drawImage(art,art.width*i/steps,0,art.width/steps,art.height,dx,(y+(mug?0:41))*cp+r*sp*cos(a),dw+.47,yh*cp)
 }
 tube(top,bt-5,r,shade)
 if(mug){
  tube(top,bt-9,r,grad(-r,0,r,0,'#fff0',[.12,'#fff0'],[.135,'#fff5'],[.17,'#fff1'],[.21,'#fff0'],[.9,'#fff0'],[.94,'#fff4'],'#fff0'))
  ellipse(0,top*cp,r,r*sp,base);ellipse(0,top*cp,r,r*sp,'#fff5')
  ellipse(0,top*cp,r-11,(r-11)*sp,grad(-r,0,r,0,'#777881','#9d9faa','#e2e4e7','#fcfcfd','#b8bbc3'))
  if(sa<0)handle()
 }else{
  tube(-185,top,r-2,base);tube(-185,top,r-2,shade)
  tube(-193,-185,r-6,base);tube(-193,-185,r-6,shade)
  tube(-230,-193,r-14,brushed)
  tube(-223,-215,r-12,'#131417')
  tube(-289,-222,r-8,base);tube(-289,-222,r-8,shade)
  for(let a=-1.53;a<1.54;a+=.049){
    const x=(r-8)*sin(a),y=sp*(r-8)*cos(a)
    box(x,y-284*cp,2.6*cos(a),55*cp,1,'#0006')
    box(x+1.9*cos(a),y-284*cp,1.2*cos(a),55*cp,1,'#fff4')
  }
  ellipse(0,-289*cp,r-8,(r-8)*sp,base)
  ellipse(0,-289*cp,r-8,(r-8)*sp,'#fff3')
  ellipse(0,-289*cp,r-16,(r-16)*sp,'#0006')
  ellipse(0,-289*cp,r-20,(r-20)*sp,base)
 }
}

function startTab(){
 if(location.hash==='#3d-studyo')show('design')
 if(location.hash==='#teklif-sepeti')show('cart')
}
window.addEventListener('hashchange',startTab)
startTab()
})();

;(()=>{
const movies=[{"g":0,"n":"Matbaa ve Kurumsal Baskı","title":"Matbaa ve|Kurumsal Baskı","caption":"Kartvizitten kataloğa, aynı renk dili.","id":0,"src":"matbaa/01-matbaa-ve-kurumsal-baski.mp4"},{"g":1,"n":"Promosyon Ürünleri","title":"Promosyon|Ürünleri","caption":"Günlük eşyalarda markanıza yer açın.","id":1,"src":"promosyon/02-promosyon-urunleri.mp4"},{"g":2,"n":"Lazer Kazıma ve Markalama","title":"Lazer Kazıma|ve Markalama","caption":"Metalde kalıcı, ince detaylar.","id":2,"src":"lazer-markalama/03-lazer-kazima-ve-markalama.mp4"},{"g":3,"n":"Dijital Baskı","title":"Dijital Baskı","caption":"Bir tasarım, pek çok farklı yüzey.","id":3,"src":"dijital-baski/04-dijital-baski.mp4"},{"g":4,"n":"Tekstil Baskı","title":"Tekstil Baskı","caption":"Kumaşla birlikte hareket eden grafikler.","id":4,"src":"tekstil-baski/05-tekstil-baski.mp4"},{"g":5,"n":"Açık Hava Reklamcılığı","title":"Açık Hava|Reklamcılığı","caption":"Vitrinden cepheye, uzaktan okunur tasarımlar.","id":5,"src":"acik-hava/06-acik-hava-reklamciligi.mp4"},{"g":6,"n":"Grafik Tasarım ve Kurumsal Kimlik","title":"Grafik Tasarım ve|Kurumsal Kimlik","caption":"İlk çizgiden baskıya tutarlı bir kimlik.","id":6,"src":"grafik-tasarim/07-grafik-tasarim-ve-kurumsal-kimlik.mp4"},{"g":0,"n":"Kartvizit","title":"Kartvizit","caption":"Dokulu kâğıt, renkli kenar ve net bir imza.","id":7,"src":"matbaa/08-kartvizit.mp4"},{"g":0,"n":"Broşür","title":"Broşür","caption":"Üç panel açıldıkça hikâyeniz ortaya çıksın.","id":8,"src":"matbaa/09-brosur.mp4"},{"g":0,"n":"Katalog","title":"Katalog","caption":"Ürünlerinizi sayfa sayfa keşfettirin.","id":9,"src":"matbaa/10-katalog.mp4"},{"g":0,"n":"Cepli dosya","title":"Cepli dosya","caption":"Kartınız ve sunumunuz aynı dosyada.","id":10,"src":"matbaa/11-cepli-dosya.mp4"},{"g":0,"n":"Antetli kâğıt","title":"Antetli kâğıt","caption":"Resmî yazışmalarınıza markanızın imzasını ekleyin.","id":11,"src":"matbaa/12-antetli-kagit.mp4"},{"g":0,"n":"Zarf","title":"Zarf","caption":"İlk izlenim, zarf henüz açılmadan başlar.","id":12,"src":"matbaa/13-zarf.mp4"},{"g":0,"n":"Etiket","title":"Etiket","caption":"Şişenin formuna uyum sağlayan bir tasarım.","id":13,"src":"matbaa/14-etiket.mp4"},{"g":0,"n":"Sticker","title":"Sticker","caption":"Ambleminizin hatlarını izleyen özel kesim.","id":14,"src":"matbaa/15-sticker.mp4"},{"g":0,"n":"Karton kesim","title":"Karton kesim","caption":"Düz tabakadan katlanabilir ambalaja.","id":15,"src":"matbaa/16-karton-kesim.mp4"},{"g":0,"n":"Ambalaj","title":"Ambalaj","caption":"Kapak açıldığında markanızın renkleri görünsün.","id":16,"src":"matbaa/17-ambalaj.mp4"},{"g":0,"n":"Roll-up","title":"Roll-up","caption":"Etkinlik alanında dikey ve taşınabilir bir vitrin.","id":17,"src":"matbaa/18-roll-up.mp4"},{"g":1,"n":"Kalem","title":"Kalem","caption":"Logo, klips ve gövde aynı çizgide.","id":18,"src":"promosyon/19-kalem.mp4"},{"g":1,"n":"Ajanda","title":"Ajanda","caption":"Kapağında ambleminiz, içinde yeni fikirler.","id":19,"src":"promosyon/20-ajanda.mp4"},{"g":1,"n":"Termos","title":"Termos","caption":"Mat gövde üzerinde renkli logo baskısı.","id":20,"src":"promosyon/21-termos.mp4"},{"g":1,"n":"Kupa","title":"Kupa","caption":"Seramik yüzeyde markanıza özel bir desen.","id":21,"src":"promosyon/22-kupa.mp4"},{"g":1,"n":"Çakmak","title":"Çakmak","caption":"Kompakt gövdede küçük ve net bir imza.","id":22,"src":"promosyon/23-cakmak.mp4"},{"g":1,"n":"Anahtarlık","title":"Anahtarlık","caption":"Deri dokusunda kabartma logo.","id":23,"src":"promosyon/24-anahtarlik.mp4"},{"g":1,"n":"Bez çanta","title":"Bez çanta","caption":"Geniş baskı alanı, günlük kullanım.","id":24,"src":"promosyon/25-bez-canta.mp4"},{"g":1,"n":"Yaka ipi","title":"Yaka ipi","caption":"Ritmik logo tekrarıyla etkinlik kimliği.","id":25,"src":"promosyon/26-yaka-ipi.mp4"},{"g":1,"n":"Kurumsal hediye setleri","title":"Kurumsal|hediye setleri","caption":"Birbiriyle uyumlu parçalar tek kutuda.","id":26,"src":"promosyon/27-kurumsal-hediye-setleri.mp4"},{"g":2,"n":"Fiber lazer","title":"Fiber lazer","caption":"İnce tarama çizgileriyle metal üzerinde iz bırakın.","id":27,"src":"lazer-markalama/28-fiber-lazer.mp4"},{"g":2,"n":"Metal markalama","title":"Metal markalama","caption":"Aynı amblem, iki farklı metal yüzey.","id":28,"src":"lazer-markalama/29-metal-markalama.mp4"},{"g":2,"n":"Logo ve isim kazıma","title":"Logo ve isim|kazıma","caption":"İsim ve amblem aynı eksende buluşsun.","id":29,"src":"lazer-markalama/30-logo-ve-isim-kazima.mp4"},{"g":2,"n":"Termos","title":"Termos","caption":"Döner aparatta işlenen metalik amblem.","id":30,"src":"lazer-markalama/31-termos.mp4"},{"g":2,"n":"Kalem","title":"Kalem","caption":"Seri markalamada her kaleme aynı hizalama.","id":31,"src":"lazer-markalama/32-kalem.mp4"},{"g":2,"n":"Metal plaka","title":"Metal plaka","caption":"Fırçalanmış yüzeyde hassas detaylar.","id":32,"src":"lazer-markalama/33-metal-plaka.mp4"},{"g":2,"n":"Silindirik yüzey markalama","title":"Silindirik yüzey|markalama","caption":"Dönüşle eşleşen bir işleme hattı.","id":33,"src":"lazer-markalama/34-silindirik-yuzey-markalama.mp4"},{"g":3,"n":"UV baskı","title":"UV baskı","caption":"Beyaz alt katmanın üzerinde canlı renkler.","id":34,"src":"dijital-baski/35-uv-baski.mp4"},{"g":3,"n":"DTF baskı","title":"DTF baskı","caption":"Tasarımınız şeffaf transfer filmine taşınır.","id":35,"src":"dijital-baski/36-dtf-baski.mp4"},{"g":3,"n":"Süblimasyon","title":"Süblimasyon","caption":"Isıyla aktarılan desen kupayı sarar.","id":36,"src":"dijital-baski/37-sublimasyon.mp4"},{"g":3,"n":"Transfer baskı","title":"Transfer baskı","caption":"Pres açılır, tasarım yüzeyde kalır.","id":37,"src":"dijital-baski/38-transfer-baski.mp4"},{"g":3,"n":"Ahşap baskı","title":"Ahşap baskı","caption":"Doğal damarların üzerinde renkli grafikler.","id":38,"src":"dijital-baski/39-ahsap-baski.mp4"},{"g":3,"n":"Cam baskı","title":"Cam baskı","caption":"Saydamlık ve örtücü baskı bir arada.","id":39,"src":"dijital-baski/40-cam-baski.mp4"},{"g":3,"n":"Akrilik baskı","title":"Akrilik baskı","caption":"Parlak kenarlar ve derinlik kazanan bir amblem.","id":40,"src":"dijital-baski/41-akrilik-baski.mp4"},{"g":4,"n":"Tişört","title":"Tişört","caption":"Göğüs baskısıyla ekibinize ortak bir görünüm.","id":41,"src":"tekstil-baski/42-tisort.mp4"},{"g":4,"n":"Sweatshirt","title":"Sweatshirt","caption":"Göğüste ana grafik, manşette küçük bir detay.","id":42,"src":"tekstil-baski/43-sweatshirt.mp4"},{"g":4,"n":"Bez çanta","title":"Bez çanta","caption":"Pamuklu dokuda geniş yüzey baskısı.","id":43,"src":"tekstil-baski/44-bez-canta.mp4"},{"g":4,"n":"Kurumsal tekstil","title":"Kurumsal tekstil","caption":"Polo yaka ve önlükte uyumlu logo yerleşimi.","id":44,"src":"tekstil-baski/45-kurumsal-tekstil.mp4"},{"g":4,"n":"DTF transfer baskı","title":"DTF transfer|baskı","caption":"Film ayrılır, renkli desen kumaşta kalır.","id":45,"src":"tekstil-baski/46-dtf-transfer-baski.mp4"},{"g":5,"n":"Branda","title":"Branda","caption":"Kuşgözleriyle çerçeveye gerilen büyük baskı.","id":46,"src":"acik-hava/47-branda.mp4"},{"g":5,"n":"Mesh branda","title":"Mesh branda","caption":"Delikli yüzeyde bütünlüğünü koruyan grafik.","id":47,"src":"acik-hava/48-mesh-branda.mp4"},{"g":5,"n":"Folyo","title":"Folyo","caption":"Araç gövdesinin çizgilerini izleyen kaplama.","id":48,"src":"acik-hava/49-folyo.mp4"},{"g":5,"n":"One way vision","title":"One way vision","caption":"Delikli cam folyosunda yakından uzağa görünüm.","id":49,"src":"acik-hava/50-one-way-vision.mp4"},{"g":5,"n":"Vitrin giydirme","title":"Vitrin giydirme","caption":"Camdan cama kesintisiz bir renk şeridi.","id":50,"src":"acik-hava/51-vitrin-giydirme.mp4"},{"g":5,"n":"Tabela","title":"Tabela","caption":"Gün ışığından akşama, görünür bir imza.","id":51,"src":"acik-hava/52-tabela.mp4"},{"g":5,"n":"Cephe baskısı","title":"Cephe baskısı","caption":"Bina boyunca hizalanan geniş baskı panelleri.","id":52,"src":"acik-hava/53-cephe-baskisi.mp4"},{"g":5,"n":"Afiş baskı","title":"Afiş baskı","caption":"Tek kampanya için birbirini tamamlayan üç afiş.","id":53,"src":"acik-hava/54-afis-baski.mp4"},{"g":6,"n":"Kurumsal kimlik","title":"Kurumsal kimlik","caption":"Amblem, renkler ve uygulama kuralları.","id":54,"src":"grafik-tasarim/55-kurumsal-kimlik.mp4"},{"g":6,"n":"Kartvizit","title":"Kartvizit","caption":"Kesim ve güvenli alan çizgileriyle dengeli bir düzen.","id":55,"src":"grafik-tasarim/56-kartvizit.mp4"},{"g":6,"n":"Katalog","title":"Katalog","caption":"Sayfa düzeni, görsel hiyerarşi ve kapak tasarımı.","id":56,"src":"grafik-tasarim/57-katalog.mp4"},{"g":6,"n":"Broşür","title":"Broşür","caption":"Katlandığında da devam eden bir grafik akışı.","id":57,"src":"grafik-tasarim/58-brosur.mp4"},{"g":6,"n":"Etiket","title":"Etiket","caption":"Bir kalıp üzerinde farklı renk ve kompozisyonlar.","id":58,"src":"grafik-tasarim/59-etiket.mp4"},{"g":6,"n":"Promosyon","title":"Promosyon","caption":"Aynı logo, ürüne özel ölçek ve konum.","id":59,"src":"grafik-tasarim/60-promosyon.mp4"},{"g":6,"n":"Baskı öncesi tasarım","title":"Baskı öncesi|tasarım","caption":"Kesim işaretleri, taşma payı ve renk kontrolü.","id":60,"src":"grafik-tasarim/61-baski-oncesi-tasarim.mp4"}],live=false
const svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
const play='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z" fill="currentColor"/></svg>'
const exit=svg('M5 5l14 14M5 19 19 5'),arrow=svg('m9 5 7 7-7 7')
const box=document.createElement('dialog')
box.className='films'
box.setAttribute('aria-label','TINTETRA tanıtım videoları')
box.innerHTML=`<div class="films-top"><b></b><button aria-label="Videoyu kapat">${exit}</button></div><div class="films-stage"></div>
<div class="films-time" hidden><button class="toggle-film" aria-label="Duraklat"></button><input type="range" aria-label="Video konumu" step="0.01" min="0" max="8" value="0"><span></span></div>
<div class="films-bottom"><div><small></small><h3></h3></div><div><button aria-label="Önceki video">${arrow}</button><button aria-label="Sonraki video">${arrow}</button><a class="btn">Teklif Al</a></div></div>`
document.body.append(box)
const el=q=>one(q,box),area=el('.films-stage'),seek=el('input'),toggle=el('.toggle-film')
let item,collection,at=0,frame=0,running=false,player,photo,canvas,base,token=0
function stop(){
 ++token;cancelAnimationFrame(frame);running=false
 if(player){player.pause();player.removeAttribute('src');player.load();player=null}
 area.replaceChildren()
}
function paint(){
 ttFrame(canvas.getContext('2d'),item,at,photo)
 seek.value=at;el('.films-time span').textContent='0:0'+Math.floor(at)+' / 0:08'
}
function tick(now){
 if(!running)return
 at=Math.min(8,Math.max(0,(now-base)/1000));paint()
 if(at>=8)switchState(false)
 else frame=requestAnimationFrame(tick)
}
function switchState(state){
 cancelAnimationFrame(frame);running=state
 if(running){
  if(at>=8)at=0
  base=performance.now()-at*1000
  frame=requestAnimationFrame(tick)
 }
 toggle.setAttribute('aria-label',state?'Duraklat':at>=8?'Tekrar oynat':'Oynat')
 toggle.innerHTML=state?svg('M8 5v14M16 5v14'):play
}
toggle.onclick=()=>switchState(!running)
seek.oninput=()=>{at=+seek.value;base=performance.now()-at*1000;paint()}
function showMovie(m){
 stop();item=m
 collection=movies.filter(f=>m.id<7?f.id<7:f.g===m.g)
 const slug=m.src.split('/')[0]
 el('h3').textContent=m.n
 el('.films-top b').textContent=m.id<7?'Hizmetlerimiz':movies[m.g].n
 el('.films-bottom small').textContent='Video '+(collection.indexOf(m)+1)+' / '+collection.length
 el('.films-bottom a').href=(live?'/iletisim':'iletisim.html')+'?h='+slug+(m.id<7?'':'&p='+encodeURIComponent(m.n))+'#teklif'
 if(!box.open)box.showModal()
 if(!live){
  player=document.createElement('video');area.append(player)
  player.muted=true;player.controls=true;player.playsInline=true;player.setAttribute('aria-label',m.n)
  player.src='video/'+m.src
  player.onerror=()=>{if(player?.error){area.textContent='Video yüklenemedi. Lütfen tekrar deneyin.'}}
  player.play().catch(()=>{})
  return
 }
 const hit=token
 el('.films-time').hidden=false
 canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720
 canvas.setAttribute('aria-label',m.n+' — '+m.caption);canvas.onclick=toggle.onclick
 area.append(canvas)
 at=0;photo=null
 if(m.id<7){
  const img=new Image()
  img.onload=()=>{if(hit===token){photo=img;if(!running)paint()}}
  img.src='/'+['tintetra-set','1','tintetra-metal','tintetra-hero','tintetra-wear','5','6'][m.id]+'.webp'
 }
 switchState(true)
}
function changeMovie(dir){showMovie(collection[(collection.indexOf(item)+dir+collection.length)%collection.length])}
el('.films-top button').onclick=()=>box.close()
const arrows=all('.films-bottom button',box)
arrows[0].onclick=()=>changeMovie(-1);arrows[1].onclick=()=>changeMovie(1)
box.onclose=stop
box.onclick=e=>{if(e.target===box)box.close()}
box.onkeydown=e=>{
 if(e.target===seek||e.target===player)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();changeMovie(e.key==='ArrowRight'?1:-1)}
 if(e.target===box&&e.key===' '&&live){e.preventDefault();switchState(!running)}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&box.open){if(player)player.pause();else switchState(false)}})
function trigger(m,css,label=''){
 const b=document.createElement('button')
 b.type='button';b.className=css
 b.innerHTML=play+label;b.title=m.n+' videosunu izle';b.setAttribute('aria-label',b.title)
 b.onclick=()=>showMovie(m)
 return b
}
all('#hizmetler .reveal').forEach((panel,g)=>panel.append(trigger(movies[g],'see-film','Tanıtımı izle')))
const lead=one('.split .btn')
if(lead){
 const group=new URL(lead.href).searchParams.get('h')
 const m=movies.find(f=>f.id<7&&f.src.startsWith(group+'/'))
 if(m)lead.after(trigger(m,'see-film','Tanıtımı izle'))
}
for(const a of all('.tt-chip a')){
 const url=new URL(a.href)
 const m=movies.find(f=>f.id>=7&&f.src.startsWith(url.searchParams.get('h')+'/')&&f.n===url.searchParams.get('p'))
 if(m)a.before(trigger(m,'play-item'))
}
const tip=one('.tt-tip span')
if(tip&&one('.chips'))tip.innerHTML='Videoyu izlemek için '+play+' simgesine, sepete eklemek için <b>+</b> simgesine basın.'
const ref=location.hash.match(/^#video-(\d+)$/)
if(ref&&movies[+ref[1]-1])showMovie(movies[+ref[1]-1])
})();
