#!/bin/bash
# Script to set up uploads folder with placeholder notices

echo "AllinBus - Setup Script"
echo "========================"
echo ""
echo "Creando estructura de carpetas..."

mkdir -p uploads/slider
mkdir -p uploads/gallery
mkdir -p uploads/drivers
mkdir -p uploads/clips
mkdir -p uploads/hero-video

echo "✅ Carpetas creadas en uploads/"
echo ""
echo "📋 INSTRUCCIONES:"
echo ""
echo "1. Coloca tus imágenes del slider en: uploads/slider/"
echo "   Nombres sugeridos: slide1.jpg, slide2.jpg, slide3.jpg"
echo ""
echo "2. Coloca las fotos del equipo en: uploads/drivers/"
echo "   Nombres sugeridos: carlos.jpg, luis.jpg, etc."
echo ""
echo "3. Coloca fotos de la galería en: uploads/gallery/"
echo "   Nombres sugeridos: foto1.jpg, foto2.jpg, ... featured.jpg"
echo ""
echo "4. Coloca los clips de video en: uploads/clips/"
echo "   Nombres sugeridos: clip1.mp4, clip2.mp4, clip3.mp4"
echo ""
echo "5. Coloca el video del hero en: uploads/hero-video/"
echo "   Nombre sugerido: hero.mp4"
echo ""
echo "6. Edita data/content.json con las rutas correctas"
echo "   O usa el panel admin en /admin/"
echo ""
echo "Para iniciar el servidor: npm start"
