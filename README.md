# 🚌 AllinBus - Sitio Web Completo

> El mejor transporte interprovincial del Perú · Desarrollado por ILIVAS

---

## 📁 Estructura del Proyecto

```
allinbus/
├── index.html              ← Página principal
├── nosotros.html           ← Página "Nosotros"
├── server.js               ← Servidor Node.js
├── package.json
│
├── css/
│   └── style.css           ← Estilos del sitio
│
├── js/
│   └── main.js             ← JS del sitio
│
├── admin/
│   ├── index.html          ← Panel de administración
│   ├── css/
│   │   └── admin.css
│   └── js/
│       └── admin.js
│
├── data/
│   └── content.json        ← ⭐ Fuente de contenido dinámico
│
└── uploads/
    ├── slider/             ← Imágenes del slider del hero
    ├── gallery/            ← Fotos de la galería
    ├── drivers/            ← Fotos de conductores
    ├── clips/              ← Videos de clips destacados
    └── hero-video/         ← Video del fondo del hero
```

---

## 🚀 Opción A: Modo Simple (sin servidor)

Abre directamente `index.html` en tu navegador.

> ⚠️ En modo `file://`, el JSON se carga localmente. El panel de admin guarda en `localStorage` y exporta un archivo `content.json` que debes reemplazar manualmente.

---

## 🖥️ Opción B: Con servidor Node.js (recomendado)

### Requisitos
- Node.js v16+
- npm

### Instalación

```bash
# 1. Entra a la carpeta
cd allinbus

# 2. Instala dependencias
npm install

# 3. Inicia el servidor
npm start
```

### Acceso

| URL | Descripción |
|-----|-------------|
| `http://localhost:3000` | Sitio web principal |
| `http://localhost:3000/admin` | Panel de administración |

---

## 🔐 Panel de Administración

**Credenciales por defecto:**
- Usuario: `admin`
- Contraseña: `allinbus2026`

> ⚠️ Cambia la contraseña en `server.js` → función `/api/login` y en `admin/js/admin.js` → array `USERS`.

### Funcionalidades del Panel

| Sección | Función |
|---------|---------|
| 🎬 Hero / Slider | Editar título, subtítulo, descripción, botón |
| 👥 Conductores | Crear, editar, eliminar. Asignar rol e imagen |
| 🖼️ Imágenes | Slider, galería, fotos de conductores |
| 🎥 Videos | Video del hero, clips destacados |
| ✏️ Textos | Acceso rápido a todos los textos editables |
| 🔚 Footer | Copyright, URL libro de reclamaciones |
| ⬇️ Exportar JSON | Descarga el `content.json` actualizado |

---

## 🖼️ Agregar Imágenes y Videos

### Método manual (modo simple)
1. Coloca el archivo en la carpeta correspondiente de `uploads/`
2. Registra la ruta en el panel admin
3. Exporta el JSON y reemplaza `data/content.json`

### Método servidor (Node.js)
1. Abre el panel admin → sección correspondiente
2. Arrastra o selecciona el archivo
3. Se sube automáticamente al servidor

### Rutas de carpetas

| Tipo | Carpeta |
|------|---------|
| Slider hero | `uploads/slider/` |
| Galería | `uploads/gallery/` |
| Fotos conductores | `uploads/drivers/` |
| Clips videos | `uploads/clips/` |
| Video hero | `uploads/hero-video/` |

---

## 🎨 Personalización

### Colores principales (css/style.css)
```css
:root {
  --blue-primary: #1565ff;  /* Azul principal */
  --blue-light: #3d8bff;    /* Azul claro */
  --bg-dark: #070c14;       /* Fondo oscuro */
}
```

### Editar el equipo
Modifica directamente `data/content.json` → array `team` o usa el panel admin.

### Roles disponibles
- `jefe` → Fila superior, descripción visible
- `programador` → Segunda fila con rol, descripción visible  
- `admin` → Segunda fila con rol, descripción visible
- `otros` → Filas siguientes, solo nombre

---

## 🗺️ Integrar Google Maps

En `index.html`, reemplaza el `div.map-placeholder` con:

```html
<iframe 
  src="https://www.google.com/maps/embed?pb=TU_EMBED_URL" 
  width="100%" height="100%"
  style="border:0;" allowfullscreen="" loading="lazy">
</iframe>
```

O usa Leaflet.js para un mapa más personalizado con rutas.

---

## 📱 Características

- ✅ Diseño dark mode (negro/azul)
- ✅ Totalmente responsive (mobile + desktop)
- ✅ Popup de aviso inicial
- ✅ Header fijo con efecto blur al scroll
- ✅ Hero con slider automático + video en loop
- ✅ Equipo con jerarquía y roles visuales
- ✅ Clips con autoplay al hacer scroll (Intersection Observer)
- ✅ Galería con lightbox
- ✅ Animaciones suaves
- ✅ Panel admin completo con CRUD de conductores
- ✅ Sistema de media upload
- ✅ Exportación de contenido en JSON

---

## 🔧 Tecnologías

- **Frontend**: HTML5, CSS3, JavaScript vanilla
- **Backend**: Node.js + Express
- **Uploads**: Multer
- **Fuentes**: Google Fonts (Bebas Neue, Rajdhani, Inter)
- **No depende** de jQuery, Bootstrap ni frameworks pesados

---

## 📝 Notas

- La web oficial de AllinBus es: https://www.allinbus.pe/
- Este proyecto fue creado para la comunidad PeruServer
- Desarrollado por: **ILIVAS**

---

*2026 © AllinBus · Desarrollado por ILIVAS*
