// ================================
// ALLINBUS - MAIN JS
// ================================

const DATA_URL = 'data/content.json';
const LS_KEY = 'allinbus_content_v2';
let siteData = {};

// ================================
// LOAD DATA
// ================================
async function loadData() {
  // 1. Intentar API del servidor
  try {
    const res = await fetch('api/content', { cache: 'no-store' });
    if (res.ok) { siteData = await res.json(); initSite(); return; }
  } catch(_) {}

  // 2. localStorage (cambios hechos desde el admin sin servidor)
  const ls = localStorage.getItem(LS_KEY);
  if (ls) {
    try { siteData = JSON.parse(ls); initSite(); return; }
    catch(_) {}
  }

  // 3. JSON estático
  try {
    const res = await fetch(DATA_URL + '?v=' + Date.now());
    if (res.ok) { siteData = await res.json(); initSite(); return; }
  } catch(_) {}

  // 4. Default
  siteData = getDefaultData();
  initSite();
}

function getDefaultData() {
  return {
    hero: {
      title_white: 'Allin', title_blue: 'Bus',
      subtitle: 'el mejor transporte INTERPROVINCIAL DEL PERU.',
      description: '¡Nuevas aventuras esperan por ti!',
      button_text: 'Se parte de nosotros, postula',
      button_url: 'https://www.allinbus.pe/',
      slider_images: [], video_url: ''
    },
    team: [], clips: [], gallery: [],
    footer: { copyright: '2026 Copyright Allinbus - Desarrollado por ILIVAS.', reclamaciones_url: '#' },
    postula_url: 'https://www.allinbus.pe/'
  };
}

// ================================
// INIT
// ================================
function initSite() {
  renderHero();
  renderTeam();
  renderClips();
  renderGallery();
  renderFooter();
  initPopup();
  initHeader();
  initSlider();
  initObserver();
  startLiveSync();
}

// ================================
// POPUP
// ================================
function initPopup() {
  const overlay = document.getElementById('popup-overlay');
  const btn = document.getElementById('popup-close');
  if (!overlay) return;
  
  // Show after short delay
  setTimeout(() => overlay.classList.remove('hidden-start'), 100);
  
  btn.addEventListener('click', () => {
    overlay.classList.add('hidden');
    setTimeout(() => overlay.style.display = 'none', 400);
  });
}

// ================================
// HEADER SCROLL
// ================================
function initHeader() {
  const header = document.querySelector('header');
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('main-nav');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  });
  
  hamburger?.addEventListener('click', () => {
    nav.classList.toggle('open');
    const spans = hamburger.querySelectorAll('span');
    hamburger.classList.toggle('active');
  });
  
  // Smooth scroll nav links
  document.querySelectorAll('[data-scroll]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.getElementById(link.dataset.scroll);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      nav.classList.remove('open');
    });
  });
}

// ================================
// RENDER HERO
// ================================
function renderHero() {
  const { hero } = siteData;
  if (!hero) return;
  
  // Brand
  const brand = document.querySelector('.hero-brand');
  if (brand) brand.innerHTML = `<span class="w">${hero.title_white}</span><span class="b">${hero.title_blue}</span>`;
  
  const subtitle = document.querySelector('.hero-subtitle');
  if (subtitle) subtitle.textContent = hero.subtitle;
  
  const desc = document.querySelector('.hero-desc');
  if (desc) desc.textContent = hero.description;
  
  const btn = document.querySelector('.hero-btn');
  if (btn) { btn.textContent = hero.button_text; btn.href = hero.button_url; }
  
  // Slider images
  const slides = document.querySelectorAll('.hero-slide');
  if (hero.slider_images?.length) {
    hero.slider_images.forEach((img, i) => {
      if (slides[i]) slides[i].style.backgroundImage = `url('${img}')`;
    });
  }
  
  // Video
  const videoEl = document.getElementById('hero-video');
  if (videoEl && hero.video_url) videoEl.src = hero.video_url;
}

// ================================
// HERO SLIDER + VIDEO
// ================================
function initSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.slider-dot');
  const videoBg = document.querySelector('.hero-video-bg');
  const videoEl = document.getElementById('hero-video');
  let current = 0;
  let sliderInterval;
  let phase = 'slider'; // 'slider' or 'video'
  const SLIDE_DURATION = 3000;

  function showSlide(index) {
    slides.forEach((s, i) => s.classList.toggle('active', i === index));
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
  }

  function startSlider() {
    phase = 'slider';
    videoBg?.classList.remove('active');
    showSlide(current);
    
    sliderInterval = setInterval(() => {
      current = (current + 1) % slides.length;
      showSlide(current);
      
      // After all slides, switch to video
      if (current === slides.length - 1) {
        clearInterval(sliderInterval);
        setTimeout(startVideo, SLIDE_DURATION);
      }
    }, SLIDE_DURATION);
  }

  function startVideo() {
    if (!videoEl || !videoEl.src || !siteData.hero?.video_url) {
      current = 0;
      startSlider();
      return;
    }
    phase = 'video';
    videoBg.classList.add('active');
    videoEl.currentTime = 0;
    videoEl.play().catch(() => {
      videoBg.classList.remove('active');
      current = 0;
      startSlider();
    });
  }

  if (videoEl) {
    videoEl.addEventListener('ended', () => {
      videoBg?.classList.remove('active');
      current = 0;
      startSlider();
    });
  }

  // Dots click
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      clearInterval(sliderInterval);
      videoBg?.classList.remove('active');
      current = i;
      showSlide(i);
      startSlider();
    });
  });

  // Arrows
  document.querySelector('.slider-arrow.prev')?.addEventListener('click', () => {
    clearInterval(sliderInterval);
    current = (current - 1 + slides.length) % slides.length;
    showSlide(current);
  });
  
  document.querySelector('.slider-arrow.next')?.addEventListener('click', () => {
    clearInterval(sliderInterval);
    current = (current + 1) % slides.length;
    showSlide(current);
  });

  showSlide(0);
  startSlider();
}

// ================================
// RENDER TEAM
// ================================
function renderTeam() {
  const container = document.getElementById('team-container');
  if (!container || !siteData.team) return;
  
  const jefe = siteData.team.filter(m => m.role === 'jefe');
  const programadores = siteData.team.filter(m => m.role === 'programador');
  const admins = siteData.team.filter(m => m.role === 'admin');
  const otros = siteData.team.filter(m => m.role === 'otros');
  
  let html = '';
  
  // JEFE row
  if (jefe.length) {
    html += `<div class="team-jefe"><div class="team-role-label">JEFE</div>`;
    html += jefe.map(m => memberHTML(m, true)).join('');
    html += `</div>`;
  }
  
  // Programadores + Admins row (with roles + descriptions)
  const row2 = [...programadores, ...admins.slice(0, 2)];
  if (row2.length) {
    html += `<div class="team-row-with-roles">`;
    row2.forEach(m => {
      html += `<div class="team-role-group">
        <div class="team-role-label">${m.role.toUpperCase()}</div>
        ${memberHTML(m, true)}
      </div>`;
    });
    html += `</div>`;
  }
  
  // Otros - filas de 3 siempre (rellena con celdas invisibles si sobran)
  const chunks = chunkArray(otros, 3);
  chunks.forEach(chunk => {
    html += `<div class="team-row-simple">`;
    chunk.forEach(m => html += memberHTML(m, false));
    for (let i = chunk.length; i < 3; i++) {
      html += `<div class="team-member" style="visibility:hidden"></div>`;
    }
    html += `</div>`;
  });
  
  container.innerHTML = html;
}

function memberHTML(member, withDesc) {
  const img = member.image 
    ? `<img src="${member.image}" alt="${member.name}" onerror="this.parentElement.innerHTML='👤'">`
    : '👤';
  
  return `
    <div class="team-member">
      <div class="team-avatar">${img}</div>
      <div class="member-name">${member.name}</div>
      ${withDesc && member.description ? `<div class="member-desc">${member.description}</div>` : ''}
    </div>
  `;
}

function chunkArray(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size));
  return chunks;
}

// ================================
// RENDER CLIPS
// ================================
function renderClips() {
  const container = document.getElementById('clips-container');
  if (!container || !siteData.clips) return;
  
  container.innerHTML = siteData.clips.map(clip => `
    <div class="clip-card" data-clip="${clip.id}">
      <video src="${clip.url || ''}" muted playsinline loop poster="${clip.thumbnail || ''}"
             onerror="this.style.display='none'"></video>
      <div class="clip-overlay">
        <div class="play-btn">▶</div>
      </div>
      <button class="clip-mute-btn" title="Toggle sound">🔇</button>
    </div>
  `).join('');
  
  // Mute toggle
  container.querySelectorAll('.clip-mute-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const video = btn.closest('.clip-card').querySelector('video');
      video.muted = !video.muted;
      btn.textContent = video.muted ? '🔇' : '🔊';
    });
  });
}

// ================================
// RENDER GALLERY
// ================================
function renderGallery() {
  const leftGrid = document.getElementById('gallery-left');
  const featured = document.getElementById('gallery-featured');
  if (!leftGrid || !siteData.gallery) return;
  
  const thumbs = siteData.gallery.slice(0, 8);
  const featuredImg = siteData.gallery[siteData.gallery.length - 1] || siteData.gallery[0];
  
  leftGrid.innerHTML = thumbs.map(img => `
    <div class="gallery-thumb" onclick="openLightbox('${img}')">
      <img src="${img}" alt="AllinBus" loading="lazy" onerror="this.parentElement.style.background='#0d1621'">
    </div>
  `).join('');
  
  if (featured && featuredImg) {
    featured.innerHTML = `<img src="${featuredImg}" alt="AllinBus Featured" loading="lazy" onerror="this.style.display='none'">`;
    featured.onclick = () => openLightbox(featuredImg);
  }
}

// ================================
// LIGHTBOX
// ================================
function openLightbox(src) {
  const lb = document.getElementById('lightbox');
  const img = lb.querySelector('img');
  img.src = src;
  lb.classList.add('active');
}

document.addEventListener('DOMContentLoaded', () => {
  const lb = document.getElementById('lightbox');
  lb?.querySelector('.lightbox-close')?.addEventListener('click', () => lb.classList.remove('active'));
  lb?.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('active'); });
});

// ================================
// RENDER FOOTER
// ================================
function renderFooter() {
  const copy = document.getElementById('footer-copy');
  const rec = document.getElementById('footer-reclamaciones');
  
  if (copy && siteData.footer) copy.textContent = siteData.footer.copyright;
  if (rec && siteData.footer) rec.href = siteData.footer.reclamaciones_url || '#';
}

// ================================
// INTERSECTION OBSERVER
// ================================
function initObserver() {
  // Fade in sections
  const fadeEls = document.querySelectorAll('.fade-in-up');
  const fadeObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  
  fadeEls.forEach(el => fadeObs.observe(el));
  
  // Autoplay clips on scroll
  const clipObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const video = entry.target.querySelector('video');
      if (!video) return;
      if (entry.isIntersecting) {
        video.play().catch(() => {});
        entry.target.querySelector('.play-btn')?.style && 
          (entry.target.querySelector('.play-btn').style.display = 'none');
      } else {
        video.pause();
        entry.target.querySelector('.play-btn')?.style && 
          (entry.target.querySelector('.play-btn').style.display = 'flex');
      }
    });
  }, { threshold: 0.5 });
  
  document.querySelectorAll('.clip-card').forEach(card => clipObs.observe(card));
}

// ================================
// LIVE SYNC — recarga cuando el admin guarda cambios
// ================================
function startLiveSync() {
  // Escucha cambios de localStorage (mismo navegador, otra pestaña)
  window.addEventListener('storage', e => {
    if (e.key === LS_KEY) {
      try {
        const newData = JSON.parse(e.newValue);
        if (newData) { siteData = newData; rerenderAll(); }
      } catch(_) {}
    }
  });

  // Polling cada 5s si hay servidor activo
  setInterval(async () => {
    try {
      const res = await fetch('api/content', { cache: 'no-store' });
      if (res.ok) {
        const newData = await res.json();
        // Solo re-renderizar si cambiaron los datos
        if (JSON.stringify(newData.team) !== JSON.stringify(siteData.team) ||
            JSON.stringify(newData.hero) !== JSON.stringify(siteData.hero) ||
            JSON.stringify(newData.gallery) !== JSON.stringify(siteData.gallery)) {
          siteData = newData;
          rerenderAll();
        }
      }
    } catch(_) {}
  }, 5000);
}

function rerenderAll() {
  renderHero();
  renderTeam();
  renderClips();
  renderGallery();
  renderFooter();
}

// ================================
// INIT
// ================================
document.addEventListener('DOMContentLoaded', loadData);
