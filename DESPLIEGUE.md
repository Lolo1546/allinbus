# 🚀 GUÍA DE DESPLIEGUE - AllinBus

---

## ¿Qué opción elegir?

| Opción | Costo | Dificultad | Persistencia real |
|--------|-------|------------|-------------------|
| **Railway** | Gratis | ⭐ Fácil | ✅ Sí |
| **Render** | Gratis | ⭐ Fácil | ✅ Sí |
| **VPS propio** | ~$5/mes | ⭐⭐ Medio | ✅ Sí |
| **GitHub Pages** | Gratis | ⭐ Fácil | ❌ Solo frontend |

---

## OPCIÓN 1 — Railway (recomendado, gratis)

### Paso 1: Subir código a GitHub
```bash
# Crea cuenta en github.com si no tienes
git init
git add .
git commit -m "AllinBus initial commit"
# Crea un repo en github.com y luego:
git remote add origin https://github.com/TU_USUARIO/allinbus.git
git push -u origin main
```

### Paso 2: Desplegar en Railway
1. Ve a **https://railway.app** → crea cuenta con GitHub
2. Click **"New Project"** → **"Deploy from GitHub repo"**
3. Selecciona tu repositorio `allinbus`
4. Railway detecta automáticamente Node.js y ejecuta `npm start`
5. Ve a **Settings → Domains** → genera una URL pública

### Paso 3: Listo
- Tu web: `https://allinbus-xxxx.railway.app`
- Tu admin: `https://allinbus-xxxx.railway.app/admin`

---

## OPCIÓN 2 — Render (también gratis)

1. Ve a **https://render.com** → crea cuenta
2. **New** → **Web Service** → conecta tu repo de GitHub
3. Configuración:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free
4. Click **Create Web Service**
5. Tu URL: `https://allinbus.onrender.com`

> ⚠️ En Render free, el servidor "duerme" si no hay visitas por 15 min. El primer clic tarda ~30 seg.

---

## OPCIÓN 3 — VPS propio (DigitalOcean, Hostinger, Contabo)

### Conectar al servidor
```bash
ssh root@IP_DE_TU_SERVIDOR
```

### Instalar Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs
node --version  # debe mostrar v20.x
```

### Subir el proyecto
```bash
# En tu PC local:
scp -r ./allinbus root@IP_SERVIDOR:/var/www/allinbus

# O con git en el servidor:
git clone https://github.com/TU_USUARIO/allinbus.git /var/www/allinbus
```

### Instalar dependencias e iniciar
```bash
cd /var/www/allinbus
npm install
node server.js  # prueba rápida
```

### Mantener el servidor corriendo (PM2)
```bash
npm install -g pm2
pm2 start server.js --name allinbus
pm2 save
pm2 startup  # se inicia automático al reiniciar el VPS
```

### Configurar Nginx (dominio + HTTPS)
```bash
apt install nginx -y

# Crear configuración
nano /etc/nginx/sites-available/allinbus
```

Pega esto (reemplaza `tudominio.com`):
```nginx
server {
    listen 80;
    server_name tudominio.com www.tudominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
ln -s /etc/nginx/sites-available/allinbus /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx

# HTTPS gratis con Let's Encrypt:
apt install certbot python3-certbot-nginx -y
certbot --nginx -d tudominio.com -d www.tudominio.com
```

---

## OPCIÓN 4 — Solo frontend (GitHub Pages / Netlify)

> ⚠️ Sin servidor Node.js. Los cambios del admin se guardan solo en **localStorage** del navegador.
> Para aplicarlos: exporta el JSON desde el admin y súbelo manualmente.

### GitHub Pages
```bash
# En github.com → repositorio → Settings → Pages
# Source: Deploy from a branch → main → / (root)
# Tu URL: https://tuusuario.github.io/allinbus
```

### Netlify (drag & drop)
1. Ve a **https://netlify.com**
2. Arrastra la carpeta `allinbus/` al área de deploy
3. Listo en 30 segundos

---

## FLUJO DE TRABAJO SIN SERVIDOR

Si usas GitHub Pages o Netlify (sin Node.js):

```
1. Abre /admin/  en tu navegador
2. Haz los cambios (agregar conductores, editar textos, etc.)
3. Los cambios se guardan en localStorage del navegador
4. La web principal los lee automáticamente (mismo navegador)
5. Para que otros vean los cambios:
   → Click "⬇️ Exportar JSON"
   → Reemplaza data/content.json en tu repositorio
   → git add data/content.json && git commit -m "update" && git push
```

---

## CAMBIAR CONTRASEÑA DEL ADMIN

Edita estas dos líneas:

**`admin/js/admin.js`** (línea ~7):
```javascript
const USERS = [{ user: 'admin', pass: 'TU_NUEVA_CONTRASEÑA' }];
```

**`server.js`** (función `/api/login`):
```javascript
if (username === 'admin' && password === 'TU_NUEVA_CONTRASEÑA') {
```

---

## VARIABLES DE ENTORNO (producción)

Crea un archivo `.env` en la raíz:
```
PORT=3000
ADMIN_USER=admin
ADMIN_PASS=contraseña_segura_aqui
```

Instala dotenv: `npm install dotenv`

En `server.js` agrega al inicio:
```javascript
require('dotenv').config();
```

---

## ESTRUCTURA FINAL EN SERVIDOR

```
/var/www/allinbus/
├── index.html
├── nosotros.html
├── server.js
├── package.json
├── css/style.css
├── js/main.js
├── admin/
├── data/content.json    ← SE ACTUALIZA DESDE EL ADMIN
└── uploads/             ← IMÁGENES Y VIDEOS SUBIDOS
    ├── slider/
    ├── gallery/
    ├── drivers/
    ├── clips/
    └── hero-video/
```

---

*Desarrollado por ILIVAS · 2026*
