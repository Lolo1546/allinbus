// ============================================================
// ALLINBUS SERVER v2  —  SQLite (sobrevive reinicios en Render)
// ============================================================
// ARQUITECTURA
//   • Textos / config / conductores → SQLite  (data/allinbus.db)
//   • Imágenes / videos             → SQLite BLOB (base64 en DB)
//
// En Render: añade un "Persistent Disk" montado en /data
// En local:  funciona sin configuración extra
// ============================================================

const express      = require('express');
const multer       = require('multer');
const fs           = require('fs');
const path         = require('path');
const cors         = require('cors');
const initSqlJs    = require('sql.js');

const app  = express();
const PORT = process.env.PORT || 3000;

const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'allinbus2026';
const DATA_DIR   = process.env.DATA_DIR   || path.join(__dirname, 'data');
const DB_PATH    = path.join(DATA_DIR, 'allinbus.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

// ── DB ────────────────────────────────────────────────────────
let db;

async function initDB() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    db = new SQL.Database(fs.readFileSync(DB_PATH));
    console.log('✅ DB cargada:', DB_PATH);
  } else {
    db = new SQL.Database();
    console.log('✨ DB nueva creada:', DB_PATH);
  }

  db.run(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);`);
  db.run(`CREATE TABLE IF NOT EXISTS team (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    name             TEXT NOT NULL,
    role             TEXT DEFAULT 'otros',
    description      TEXT DEFAULT '',
    show_description INTEGER DEFAULT 0,
    image_url        TEXT DEFAULT '',
    image_data       TEXT DEFAULT '',
    sort_order       INTEGER DEFAULT 99
  );`);
  db.run(`CREATE TABLE IF NOT EXISTS media (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    type       TEXT NOT NULL,
    url        TEXT DEFAULT '',
    data       TEXT DEFAULT '',
    mimetype   TEXT DEFAULT '',
    filename   TEXT DEFAULT '',
    title      TEXT DEFAULT '',
    sort_order INTEGER DEFAULT 99
  );`);

  const count = db.exec('SELECT COUNT(*) FROM settings')[0]?.values[0][0] || 0;
  if (count === 0) seedDefaults();
  else persistDB();
}

function persistDB() {
  fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
}

function seedDefaults() {
  const cfg = {
    'hero.title_white': 'Allin', 'hero.title_blue': 'Bus',
    'hero.subtitle': 'el mejor transporte INTERPROVINCIAL DEL PERU.',
    'hero.description': '¡Nuevas aventuras esperan por ti!',
    'hero.button_text': 'Se parte de nosotros, postula',
    'hero.button_url': 'https://www.allinbus.pe/', 'hero.video_url': '',
    'footer.copyright': '2026 Copyright Allinbus - Desarrollado por ILIVAS.',
    'footer.reclamaciones_url': '#', 'postula_url': 'https://www.allinbus.pe/'
  };
  const st = db.prepare('INSERT OR REPLACE INTO settings VALUES (?,?)');
  Object.entries(cfg).forEach(([k,v]) => st.run([k,v])); st.free();

  const members = [
    ['Carlos Mendoza','jefe','Líder del equipo, enfocado en la excelencia del servicio.',1,'uploads/drivers/carlos.jpg',1],
    ['Luis Ramírez','programador','Desarrollador de sistemas y soluciones tecnológicas.',1,'uploads/drivers/luis.jpg',2],
    ['Miguel Torres','admin','Administración y control de operaciones.',1,'uploads/drivers/miguel.jpg',3],
    ['Jorge Huamán','admin','Gestión administrativa y soporte general.',1,'uploads/drivers/jorge.jpg',4],
    ['Pedro Gómez','otros','',0,'uploads/drivers/pedro.jpg',5],
    ['Daniel Quispe','otros','',0,'uploads/drivers/daniel.jpg',6],
    ['Edgar Ramos','otros','',0,'uploads/drivers/edgar.jpg',7],
    ['Roberto Silva','otros','',0,'uploads/drivers/roberto.jpg',8],
    ['Andrés Flores','otros','',0,'uploads/drivers/andres.jpg',9],
    ['Walter Soto','otros','',0,'uploads/drivers/walter.jpg',10],
    ['Jhonatan Cruz','otros','',0,'uploads/drivers/jhonatan.jpg',11],
    ['Diego Valencia','otros','',0,'uploads/drivers/diego.jpg',12],
  ];
  const tm = db.prepare('INSERT INTO team (name,role,description,show_description,image_url,sort_order) VALUES (?,?,?,?,?,?)');
  members.forEach(m => tm.run(m)); tm.free();

  const media = db.prepare('INSERT INTO media (type,url,title,sort_order) VALUES (?,?,?,?)');
  ['slide1.jpg','slide2.jpg','slide3.jpg'].forEach((f,i) =>
    media.run(['slider', `uploads/slider/${f}`, `Slide ${i+1}`, i+1]));
  ['foto1','foto2','foto3','foto4','foto5','foto6','foto7','foto8','featured'].forEach((f,i) =>
    media.run(['gallery', `uploads/gallery/${f}.jpg`, f, i+1]));
  [['AllinBus en ruta',1],['Atardecer en la carretera',2],['Paisajes del Perú',3]].forEach(([t,o],i) =>
    media.run(['clips', `uploads/clips/clip${i+1}.mp4`, t, o]));
  media.free();

  persistDB();
  console.log('📦 Datos por defecto insertados');
}

// ── Helpers ───────────────────────────────────────────────────
function getSetting(key) {
  return db.exec(`SELECT value FROM settings WHERE key=?`, [key])[0]?.values[0]?.[0] ?? '';
}
function setSetting(key, value) {
  db.run('INSERT OR REPLACE INTO settings VALUES (?,?)', [key, String(value ?? '')]);
}

function buildContent() {
  const allS = db.exec('SELECT key,value FROM settings')[0];
  const s = {};
  allS?.values.forEach(([k,v]) => { s[k]=v; });

  const mediaRow = (type) => db.exec(
    `SELECT id,url,data,mimetype,filename,title FROM media WHERE type=? ORDER BY sort_order`, [type]
  )[0];

  const toSrc = (url, data, mime) => data ? `data:${mime};base64,${data}` : url;

  const sliderRows   = mediaRow('slider');
  const slider_images = sliderRows?.values.map(([,url,data,mime]) => toSrc(url,data,mime)) || [];

  const galleryRows = mediaRow('gallery');
  const gallery     = galleryRows?.values.map(([,url,data,mime]) => toSrc(url,data,mime)) || [];

  const clipRows = mediaRow('clips');
  const clips    = clipRows?.values.map(([id,url,data,mime,,title]) => ({
    id, title, url: toSrc(url,data,mime)
  })) || [];

  const hvRow    = db.exec(`SELECT url,data,mimetype FROM media WHERE type='hero-video' ORDER BY id DESC LIMIT 1`)[0];
  const hv       = hvRow?.values[0];
  const video_url = hv ? toSrc(hv[0],hv[1],hv[2]) : (s['hero.video_url']||'');

  const teamRows = db.exec('SELECT id,name,role,description,show_description,image_url,image_data FROM team ORDER BY sort_order')[0];
  const team = teamRows?.values.map(([id,name,role,desc,showDesc,imgUrl,imgData]) => ({
    id, name, role, description: desc||'', show_description: !!showDesc,
    image: imgData ? `data:image/jpeg;base64,${imgData}` : (imgUrl||'')
  })) || [];

  return {
    hero: {
      title_white: s['hero.title_white']||'Allin', title_blue: s['hero.title_blue']||'Bus',
      subtitle: s['hero.subtitle']||'', description: s['hero.description']||'',
      button_text: s['hero.button_text']||'', button_url: s['hero.button_url']||'',
      video_url, slider_images
    },
    team, clips, gallery,
    footer: { copyright: s['footer.copyright']||'', reclamaciones_url: s['footer.reclamaciones_url']||'#' },
    postula_url: s['postula_url']||''
  };
}

// ── Multer (memoria, no disco) ────────────────────────────────
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/');
    cb(ok ? null : new Error('Solo imágenes y videos'), ok);
  }
});

// ── Express ───────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(__dirname));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── RUTAS API ───────────────────────────────────────────────

app.get('/api/status', (req, res) => res.json({ ok: true, db: 'sqlite', version: '2.0' }));

// GET content
app.get('/api/content', (req, res) => {
  try { res.json(buildContent()); }
  catch(e) { console.error(e); res.status(500).json({ error: e.message }); }
});

// POST content (textos/config)
app.post('/api/content', (req, res) => {
  try {
    const b = req.body;
    if (b.hero) {
      ['title_white','title_blue','subtitle','description','button_text','button_url'].forEach(k => {
        if (b.hero[k] !== undefined) setSetting(`hero.${k}`, b.hero[k]);
      });
    }
    if (b.footer) {
      if (b.footer.copyright !== undefined)         setSetting('footer.copyright', b.footer.copyright);
      if (b.footer.reclamaciones_url !== undefined) setSetting('footer.reclamaciones_url', b.footer.reclamaciones_url);
    }
    if (b.postula_url !== undefined) setSetting('postula_url', b.postula_url);
    persistDB();
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// POST team
app.post('/api/team', (req, res) => {
  try {
    const { name, role, description, show_description, image_url } = req.body;
    if (!name) return res.status(400).json({ error: 'name requerido' });
    db.run('INSERT INTO team (name,role,description,show_description,image_url,sort_order) VALUES (?,?,?,?,?,99)',
      [name, role||'otros', description||'', show_description?1:0, image_url||'']);
    const id = db.exec('SELECT last_insert_rowid()')[0].values[0][0];
    persistDB();
    res.json({ success: true, id });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// PUT team/:id
app.put('/api/team/:id', (req, res) => {
  try {
    const { name, role, description, show_description, image_url } = req.body;
    db.run('UPDATE team SET name=?,role=?,description=?,show_description=?,image_url=? WHERE id=?',
      [name, role||'otros', description||'', show_description?1:0, image_url||'', req.params.id]);
    persistDB();
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// DELETE team/:id
app.delete('/api/team/:id', (req, res) => {
  try {
    db.run('DELETE FROM team WHERE id=?', [req.params.id]);
    persistDB();
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// POST upload/:type  (guarda BLOB en SQLite)
app.post('/api/upload/:type', upload.array('files', 10), (req, res) => {
  try {
    const type  = req.params.type;
    const valid = ['slider','gallery','drivers','clips','hero-video'];
    if (!valid.includes(type)) return res.status(400).json({ error: 'tipo inválido' });

    const results = [];

    req.files.forEach((file, i) => {
      const b64  = file.buffer.toString('base64');
      const mime = file.mimetype;
      const fn   = file.originalname;

      if (type === 'drivers') {
        const mid = req.body.member_id;
        if (mid) { db.run('UPDATE team SET image_data=?,image_url="" WHERE id=?', [b64, mid]); }
        results.push({ filename: fn, path: `data:${mime};base64,${b64}` });

      } else if (type === 'hero-video') {
        db.run("DELETE FROM media WHERE type='hero-video'");
        db.run('INSERT INTO media (type,data,mimetype,filename,sort_order) VALUES (?,?,?,?,1)', [type,b64,mime,fn]);
        setSetting('hero.video_url', '');
        results.push({ filename: fn, path: `data:${mime};base64,${b64}` });

      } else {
        const maxO = db.exec(`SELECT COALESCE(MAX(sort_order),0) FROM media WHERE type=?`,[type])[0]?.values[0][0]||0;
        db.run('INSERT INTO media (type,data,mimetype,filename,title,sort_order) VALUES (?,?,?,?,?,?)',
          [type, b64, mime, fn, fn.replace(/\.[^.]+$/,''), maxO + i + 1]);
        results.push({ filename: fn, path: `data:${mime};base64,${b64}` });
      }
    });

    persistDB();
    res.json({ success: true, files: results });
  } catch(e) { console.error(e); res.status(500).json({ error: e.message }); }
});

// DELETE media/:type/:id
app.delete('/api/media/:type/:id', (req, res) => {
  try {
    db.run('DELETE FROM media WHERE type=? AND id=?', [req.params.type, req.params.id]);
    persistDB();
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// POST login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === ADMIN_USER && password === ADMIN_PASS)
    res.json({ success: true });
  else
    res.status(401).json({ success: false, message: 'Credenciales incorrectas' });
});

// ── Start ─────────────────────────────────────────────────────
initDB().then(() => {
  app.listen(PORT, () => console.log(`
  ╔══════════════════════════════════════╗
  ║       ALLINBUS SERVER v2             ║
  ╠══════════════════════════════════════╣
  ║  🗃️  Base de datos : SQLite          ║
  ║  💾  Archivo DB   : ${path.basename(DB_PATH)}  ║
  ║  🌐  URL          : localhost:${PORT}    ║
  ║  🔧  Admin        : /admin           ║
  ╚══════════════════════════════════════╝`));
}).catch(e => { console.error('Error DB:', e); process.exit(1); });
