// ================================
// ALLINBUS ADMIN JS v3
// ================================
const API = '../api';
const LS_KEY = 'allinbus_content_v2';
const USERS = [{ user: 'admin', pass: 'allinbus2026' }];

let currentData     = {};
let currentPage     = 'dashboard';
let editingMemberId = null;
let serverOnline    = false;

// ── AUTH ──────────────────────────────────────────────────────
function checkAuth() { return sessionStorage.getItem('ab_auth') === '1'; }
function showLogin() { document.getElementById('login-section').style.display='flex'; document.getElementById('admin-section').style.display='none'; }
function showAdmin() { document.getElementById('login-section').style.display='none'; document.getElementById('admin-section').style.display='flex'; loadData(); }

function login() {
  const u=document.getElementById('login-user').value.trim();
  const p=document.getElementById('login-pass').value;
  const err=document.getElementById('login-error');
  const ok=USERS.find(x=>x.user===u&&x.pass===p);
  if(ok){ sessionStorage.setItem('ab_auth','1'); err.classList.remove('show'); showAdmin(); }
  else { err.textContent='❌ Usuario o contraseña incorrectos.'; err.classList.add('show'); }
}
function logout(){ sessionStorage.removeItem('ab_auth'); showLogin(); }

// ── LOAD DATA ─────────────────────────────────────────────────
async function loadData() {
  // 1. Servidor
  try {
    const r = await fetch(API+'/content',{cache:'no-store'});
    if(r.ok){ currentData=await r.json(); serverOnline=true; setBadge(true); initPanels(); return; }
  } catch(_) {}

  // 2. localStorage
  serverOnline=false; setBadge(false);
  const ls=localStorage.getItem(LS_KEY);
  if(ls){ try{ currentData=JSON.parse(ls); initPanels(); showToast('Cargando desde localStorage','info'); return; }catch(_){} }

  // 3. JSON estático
  try {
    const r=await fetch('../data/content.json?v='+Date.now());
    if(r.ok){ currentData=await r.json(); initPanels(); return; }
  } catch(_) {}

  currentData=defaultData(); initPanels();
}

function setBadge(online){
  const b=document.getElementById('server-badge');
  if(!b) return;
  b.textContent=online?'🟢 Servidor online':'🟡 Modo local';
  b.style.color=online?'var(--success)':'var(--warning)';
}

function initPanels(){
  renderDashboard(); renderHeroForm(); renderTeamTable();
  renderMediaGrid('slider-grid', currentData.hero?.slider_images||[]);
  renderMediaGrid('gallery-grid-admin', currentData.gallery||[]);
  renderFooterForm(); updateStats();
}

function defaultData(){
  return {
    hero:{title_white:'Allin',title_blue:'Bus',subtitle:'el mejor transporte INTERPROVINCIAL DEL PERU.',description:'¡Nuevas aventuras esperan por ti!',button_text:'Se parte de nosotros, postula',button_url:'https://www.allinbus.pe/',slider_images:[],video_url:''},
    team:[
      {id:1,name:'Carlos Mendoza',role:'jefe',description:'Líder del equipo, enfocado en la excelencia del servicio.',show_description:true,image:''},
      {id:2,name:'Luis Ramírez',role:'programador',description:'Desarrollador de sistemas y soluciones tecnológicas.',show_description:true,image:''},
      {id:3,name:'Miguel Torres',role:'admin',description:'Administración y control de operaciones.',show_description:true,image:''},
      {id:4,name:'Jorge Huamán',role:'admin',description:'Gestión administrativa y soporte general.',show_description:true,image:''},
    ],
    clips:[], gallery:[],
    footer:{copyright:'2026 Copyright Allinbus - Desarrollado por ILIVAS.',reclamaciones_url:'#'},
    postula_url:'https://www.allinbus.pe/'
  };
}

// ── SAVE helpers ──────────────────────────────────────────────
async function apiPost(path, body){
  if(!serverOnline) return false;
  try{
    const r=await fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    return r.ok;
  }catch(_){ serverOnline=false; setBadge(false); return false; }
}
async function apiPut(path, body){
  if(!serverOnline) return false;
  try{
    const r=await fetch(API+path,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    return r.ok;
  }catch(_){ serverOnline=false; setBadge(false); return false; }
}
async function apiDelete(path){
  if(!serverOnline) return false;
  try{
    const r=await fetch(API+path,{method:'DELETE'});
    return r.ok;
  }catch(_){ serverOnline=false; setBadge(false); return false; }
}

function saveLocal(){
  localStorage.setItem(LS_KEY, JSON.stringify(currentData));
  // Dispara evento storage en otras pestañas (mismo origen)
  // Para la misma pestaña forzamos un custom event
  window.dispatchEvent(new StorageEvent('storage', {
    key: LS_KEY,
    newValue: JSON.stringify(currentData),
    storageArea: localStorage
  }));
}

// ── NAVIGATION ────────────────────────────────────────────────
function navigateTo(page){
  currentPage=page;
  document.querySelectorAll('.nav-item').forEach(i=>i.classList.toggle('active',i.dataset.page===page));
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  document.getElementById('panel-'+page)?.classList.add('active');
  const titles={dashboard:'📊 Dashboard',hero:'🎬 Editar Hero',team:'👥 Conductores',media:'🖼️ Imágenes',videos:'🎥 Videos / Clips',textos:'✏️ Textos',footer:'🔚 Footer'};
  document.getElementById('page-title').textContent=titles[page]||page;
  if(page==='footer') renderFooterForm();
  if(page==='videos') renderClipsList();
  if(page==='team')   renderTeamTable();
}

// ── DASHBOARD ─────────────────────────────────────────────────
function renderDashboard(){ updateStats(); }
function updateStats(){
  const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
  set('stat-drivers',(currentData.team||[]).length);
  set('stat-clips',(currentData.clips||[]).length);
  set('stat-gallery',(currentData.gallery||[]).length);
  set('stat-slides',(currentData.hero?.slider_images||[]).length);
}

// ── HERO FORM ─────────────────────────────────────────────────
function renderHeroForm(){
  const h=currentData.hero||{};
  const sv=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v||'';};
  sv('hero-title-white',h.title_white); sv('hero-title-blue',h.title_blue);
  sv('hero-subtitle',h.subtitle); sv('hero-description',h.description);
  sv('hero-btn-text',h.button_text); sv('hero-btn-url',h.button_url);
  sv('postula-url',currentData.postula_url);
}
async function saveHero(){
  if(!currentData.hero) currentData.hero={};
  const gv=id=>document.getElementById(id)?.value||'';
  currentData.hero.title_white=gv('hero-title-white'); currentData.hero.title_blue=gv('hero-title-blue');
  currentData.hero.subtitle=gv('hero-subtitle'); currentData.hero.description=gv('hero-description');
  currentData.hero.button_text=gv('hero-btn-text'); currentData.hero.button_url=gv('hero-btn-url');
  currentData.postula_url=gv('postula-url');
  saveLocal();
  const ok=await apiPost('/content',{hero:currentData.hero,postula_url:currentData.postula_url});
  showToast(ok?'✅ Hero guardado en servidor':'💾 Guardado localmente. Exporta el JSON si no hay servidor.',ok?'success':'info');
}

// ── TEAM ──────────────────────────────────────────────────────
function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

function renderTeamTable(){
  const tbody=document.getElementById('team-tbody'); if(!tbody) return;
  const team=currentData.team||[];
  if(!team.length){ tbody.innerHTML='<tr><td colspan="5" style="text-align:center;color:var(--white-50);padding:30px;">No hay conductores. Haz clic en ➕ Agregar.</td></tr>'; return; }
  tbody.innerHTML=team.map(m=>`
    <tr>
      <td><div style="display:flex;align-items:center;gap:10px;">
        <div class="avatar-sm">${m.image?`<img src="${m.image.startsWith('data:')?m.image:'../'+m.image}" onerror="this.parentElement.textContent='👤'">`:'👤'}</div>
        <span style="font-weight:600;">${esc(m.name)}</span>
      </div></td>
      <td><span class="role-badge role-${m.role}">${m.role}</span></td>
      <td style="color:var(--white-50);font-size:.82rem;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(m.description||'-')}</td>
      <td>${m.show_description?'<span style="color:var(--success)">✓ Sí</span>':'<span style="color:var(--white-50)">No</span>'}</td>
      <td><div style="display:flex;gap:8px;">
        <button class="btn btn-sm btn-secondary" onclick="editMember(${m.id})">✏️ Editar</button>
        <button class="btn btn-sm btn-danger" onclick="deleteMember(${m.id})">🗑️</button>
      </div></td>
    </tr>`).join('');
}

function openAddMember(){ editingMemberId=null; document.getElementById('member-modal-title').textContent='Agregar Conductor'; clearMemberForm(); openModal('member-modal'); }

function editMember(id){
  const m=(currentData.team||[]).find(x=>x.id===id); if(!m) return;
  editingMemberId=id;
  document.getElementById('member-modal-title').textContent='Editar Conductor';
  document.getElementById('member-name').value=m.name||'';
  document.getElementById('member-role').value=m.role||'otros';
  document.getElementById('member-desc').value=m.description||'';
  document.getElementById('member-show-desc').checked=!!m.show_description;
  document.getElementById('member-image').value=(m.image&&!m.image.startsWith('data:'))?m.image:'';
  document.getElementById('member-image-preview').src=m.image||'';
  document.getElementById('member-image-preview').style.display=m.image?'block':'none';
  openModal('member-modal');
}

async function saveMember(){
  const name=document.getElementById('member-name').value.trim();
  if(!name){ showToast('El nombre es requerido','error'); return; }
  const payload={
    name, role:document.getElementById('member-role').value,
    description:document.getElementById('member-desc').value.trim(),
    show_description:document.getElementById('member-show-desc').checked,
    image_url:document.getElementById('member-image').value.trim()
  };

  if(!currentData.team) currentData.team=[];

  if(editingMemberId!==null){
    // --- EDITAR ---
    let ok=false;
    if(serverOnline){
      ok=await apiPut('/team/'+editingMemberId, payload);
    }
    // Actualizar local siempre
    const idx=currentData.team.findIndex(m=>m.id===editingMemberId);
    if(idx!==-1) currentData.team[idx]={...currentData.team[idx],...payload,image:payload.image_url};
    saveLocal();
    showToast(ok?'✅ Conductor actualizado en servidor':'💾 Actualizado localmente',ok?'success':'info');
  } else {
    // --- AGREGAR ---
    let newId=null;
    if(serverOnline){
      try{
        const r=await fetch(API+'/team',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
        if(r.ok){ const d=await r.json(); newId=d.id; }
      }catch(_){ serverOnline=false; setBadge(false); }
    }
    if(!newId){ const maxId=currentData.team.reduce((a,m)=>Math.max(a,m.id||0),0); newId=maxId+1; }
    currentData.team.push({id:newId,...payload,image:payload.image_url,show_description:payload.show_description});
    saveLocal();
    showToast(serverOnline?'✅ Conductor agregado en servidor':'💾 Agregado localmente',serverOnline?'success':'info');
  }

  closeModal('member-modal');
  renderTeamTable();
  updateStats();
}

async function deleteMember(id){
  if(!confirm('¿Eliminar este conductor? Esta acción no se puede deshacer.')) return;
  let ok=false;
  if(serverOnline){ ok=await apiDelete('/team/'+id); }
  currentData.team=(currentData.team||[]).filter(m=>m.id!==id);
  saveLocal();
  renderTeamTable(); updateStats();
  showToast(ok?'✅ Conductor eliminado del servidor':'🗑️ Eliminado localmente',ok?'success':'info');
}

function clearMemberForm(){
  ['member-name','member-desc','member-image'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});
  const r=document.getElementById('member-role'); if(r)r.value='otros';
  const s=document.getElementById('member-show-desc'); if(s)s.checked=false;
  const pr=document.getElementById('member-image-preview'); if(pr){pr.src='';pr.style.display='none';}
}

// ── MEDIA GRID ────────────────────────────────────────────────
function renderMediaGrid(containerId, images){
  const grid=document.getElementById(containerId); if(!grid) return;
  if(!images.length){ grid.innerHTML='<div style="color:var(--white-50);padding:12px;font-size:.85rem;">No hay imágenes.</div>'; return; }
  grid.innerHTML=images.map((src,i)=>`
    <div class="media-item">
      <img src="${src}" alt="img ${i}" onerror="this.style.opacity='.2'">
      <div class="media-item-overlay">
        <button onclick="removeMediaByIndex('${containerId}',${i})" style="background:var(--danger);border:none;color:white;padding:6px 10px;border-radius:6px;cursor:pointer;font-size:11px;">🗑️</button>
      </div>
    </div>`).join('');
}

async function removeMediaByIndex(containerId, idx){
  if(!confirm('¿Quitar esta imagen?')) return;
  if(containerId==='slider-grid'){
    currentData.hero.slider_images=(currentData.hero.slider_images||[]).filter((_,i)=>i!==idx);
    renderMediaGrid('slider-grid',currentData.hero.slider_images||[]);
  } else {
    currentData.gallery=(currentData.gallery||[]).filter((_,i)=>i!==idx);
    renderMediaGrid('gallery-grid-admin',currentData.gallery||[]);
  }
  saveLocal();
  if(serverOnline){ await apiPost('/content',{hero:currentData.hero}); }
  updateStats();
  showToast('Imagen quitada','success');
}

async function handleImageUpload(input, type){
  const files=Array.from(input.files); if(!files.length) return;

  if(serverOnline){
    const fd=new FormData(); files.forEach(f=>fd.append('files',f));
    try{
      const r=await fetch(API+'/upload/'+type,{method:'POST',body:fd});
      const d=await r.json();
      if(d.success){
        d.files.forEach(f=>{
          if(type==='slider'){ if(!currentData.hero.slider_images)currentData.hero.slider_images=[]; currentData.hero.slider_images.push(f.path); }
          else if(type==='gallery'){ if(!currentData.gallery)currentData.gallery=[]; currentData.gallery.push(f.path); }
        });
        renderMediaGrid('slider-grid',currentData.hero?.slider_images||[]);
        renderMediaGrid('gallery-grid-admin',currentData.gallery||[]);
        saveLocal(); updateStats();
        showToast('✅ '+files.length+' imagen(es) guardadas en servidor','success'); return;
      }
    }catch(_){ serverOnline=false; setBadge(false); }
  }

  // Sin servidor: leer como base64 y guardar local
  for(const file of files){
    const b64=await toBase64(file);
    if(type==='slider'){ if(!currentData.hero.slider_images)currentData.hero.slider_images=[]; currentData.hero.slider_images.push(b64); }
    else if(type==='gallery'){ if(!currentData.gallery)currentData.gallery=[]; currentData.gallery.push(b64); }
  }
  renderMediaGrid('slider-grid',currentData.hero?.slider_images||[]);
  renderMediaGrid('gallery-grid-admin',currentData.gallery||[]);
  saveLocal(); updateStats();
  showToast('💾 Imagen(es) guardadas localmente en localStorage','info');
}

async function handleDriverPhoto(input){
  const file=input.files[0]; if(!file) return;
  const mid=editingMemberId;

  if(serverOnline && mid){
    const fd=new FormData(); fd.append('files',file); fd.append('member_id',mid);
    try{
      const r=await fetch(API+'/upload/drivers',{method:'POST',body:fd});
      const d=await r.json();
      if(d.success && d.files[0]){
        const src=d.files[0].path;
        document.getElementById('member-image-preview').src=src;
        document.getElementById('member-image-preview').style.display='block';
        document.getElementById('member-image').value='';
        const m=(currentData.team||[]).find(x=>x.id===mid);
        if(m) m.image=src;
        saveLocal(); renderTeamTable();
        showToast('✅ Foto guardada en servidor','success'); return;
      }
    }catch(_){ serverOnline=false; setBadge(false); }
  }

  // Sin servidor: base64 local
  const b64=await toBase64(file);
  document.getElementById('member-image-preview').src=b64;
  document.getElementById('member-image-preview').style.display='block';
  document.getElementById('member-image').value='';
  if(mid){ const m=(currentData.team||[]).find(x=>x.id===mid); if(m) m.image=b64; saveLocal(); renderTeamTable(); }
  showToast('💾 Foto guardada localmente','info');
}

async function handleVideoUpload(input, type){
  const file=input.files?.[0]; if(!file) return;
  if(serverOnline){
    const fd=new FormData(); fd.append('files',file);
    try{
      const r=await fetch(API+'/upload/'+type,{method:'POST',body:fd});
      const d=await r.json();
      if(d.success && d.files[0]){
        const src=d.files[0].path;
        if(type==='hero-video'){ currentData.hero.video_url=src; const el=document.getElementById('hero-video-filename'); if(el)el.textContent=file.name; }
        else if(type==='clips'){ if(!currentData.clips)currentData.clips=[]; currentData.clips.push({id:Date.now(),url:src,title:file.name.replace(/\.[^.]+$/,'')}); renderClipsList(); }
        saveLocal(); updateStats();
        showToast('✅ Video guardado en servidor','success'); return;
      }
    }catch(_){ serverOnline=false; setBadge(false); }
  }
  // Sin servidor: base64
  const b64=await toBase64(file);
  if(type==='hero-video'){ currentData.hero.video_url=b64; const el=document.getElementById('hero-video-filename'); if(el)el.textContent=file.name; }
  else if(type==='clips'){ if(!currentData.clips)currentData.clips=[]; currentData.clips.push({id:Date.now(),url:b64,title:file.name.replace(/\.[^.]+$/,'')}); renderClipsList(); }
  saveLocal(); updateStats();
  showToast('💾 Video guardado localmente (puede ser pesado en localStorage)','warning');
}

function toBase64(file){
  return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=e=>res(e.target.result); r.onerror=rej; r.readAsDataURL(file); });
}

// ── CLIPS LIST ────────────────────────────────────────────────
function renderClipsList(){
  const tbody=document.getElementById('clips-tbody'); if(!tbody) return;
  const clips=currentData.clips||[];
  if(!clips.length){ tbody.innerHTML='<tr><td colspan="3" style="text-align:center;color:var(--white-50);padding:20px;">No hay clips.</td></tr>'; return; }
  tbody.innerHTML=clips.map((c,i)=>`
    <tr>
      <td>${i+1}</td>
      <td>${esc(c.title||'Clip '+(i+1))}</td>
      <td><button class="btn btn-sm btn-danger" onclick="removeClip(${c.id})">🗑️ Eliminar</button></td>
    </tr>`).join('');
}

async function removeClip(id){
  if(!confirm('¿Eliminar este clip?')) return;
  if(serverOnline){ await apiDelete('/media/clips/'+id); }
  currentData.clips=(currentData.clips||[]).filter(c=>c.id!==id);
  saveLocal(); renderClipsList(); updateStats();
  showToast('Clip eliminado','success');
}

// ── FOOTER ────────────────────────────────────────────────────
function renderFooterForm(){
  const sv=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v||'';};
  sv('footer-copyright',currentData.footer?.copyright);
  sv('footer-reclamaciones-url',currentData.footer?.reclamaciones_url);
}
async function saveFooter(){
  if(!currentData.footer) currentData.footer={};
  currentData.footer.copyright=document.getElementById('footer-copyright')?.value||'';
  currentData.footer.reclamaciones_url=document.getElementById('footer-reclamaciones-url')?.value||'';
  saveLocal();
  const ok=await apiPost('/content',{footer:currentData.footer});
  showToast(ok?'✅ Footer guardado':'💾 Footer guardado localmente',ok?'success':'info');
}

// ── EXPORT JSON ───────────────────────────────────────────────
function exportJSON(){
  const blob=new Blob([JSON.stringify(currentData,null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='content.json'; a.click();
  showToast('content.json descargado. Reemplaza data/content.json en tu servidor.','success');
}

// ── MODAL ─────────────────────────────────────────────────────
function openModal(id){ document.getElementById(id)?.classList.add('open'); }
function closeModal(id){ document.getElementById(id)?.classList.remove('open'); }

// ── TOAST ─────────────────────────────────────────────────────
function showToast(msg,type='info'){
  const c=document.getElementById('toast-container'); if(!c) return;
  const icons={success:'✅',error:'❌',info:'ℹ️',warning:'⚠️'};
  const t=document.createElement('div'); t.className='toast toast-'+type;
  t.innerHTML='<span>'+icons[type]+'</span><span>'+msg+'</span>'; c.appendChild(t);
  setTimeout(()=>{ t.style.cssText='opacity:0;transform:translateY(10px);transition:all .3s'; setTimeout(()=>t.remove(),300); },4000);
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded',()=>{
  checkAuth()?showAdmin():showLogin();
  document.getElementById('login-form')?.addEventListener('submit',e=>{e.preventDefault();login();});
  document.querySelectorAll('.nav-item[data-page]').forEach(i=>i.addEventListener('click',()=>navigateTo(i.dataset.page)));
  document.querySelectorAll('.upload-area').forEach(area=>{
    area.addEventListener('dragover',e=>{e.preventDefault();area.classList.add('dragover');});
    area.addEventListener('dragleave',()=>area.classList.remove('dragover'));
    area.addEventListener('drop',e=>{
      e.preventDefault(); area.classList.remove('dragover');
      const inp=area.querySelector('input[type=file]');
      if(inp&&e.dataTransfer.files.length){ const dt=new DataTransfer(); Array.from(e.dataTransfer.files).forEach(f=>dt.items.add(f)); inp.files=dt.files; inp.dispatchEvent(new Event('change')); }
    });
  });
  navigateTo('dashboard');
});
