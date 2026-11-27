# Parcial 02 - Sistemas Gráficos

**Problema asignado:** 3  
**Identificación:** últimos cuatro dígitos 1302  
**Objeto:** un único Torus (toroide)  
**Requisito:** textura de madera.

## Cambios realizados

- Se conserva el proyecto Three.js original y su estructura.
- Se conserva el fondo HDR original `static/textures/environmentMap/2k.hdr`, usado como fondo y entorno de iluminación/reflexión.
- Se conserva el resto de las texturas y recursos originales del proyecto.
- Se elimina la esfera y el plano; el único objeto geométrico visible es el Torus.
- El Torus utiliza los mapas originales de madera: color, normales, rugosidad, oclusión ambiental y relieve.
- Se incluyen controles para el acabado de madera y tres vistas para las evidencias.

## Ejecutar en Windows

1. Instalar Node.js LTS.
2. Descomprimir el ZIP y abrir la carpeta del proyecto en Visual Studio Code.
3. Abrir una terminal en la carpeta donde está `package.json`.
4. Ejecutar:

```powershell
npm install
npm run dev
```

5. Abrir la dirección local que muestra Vite, normalmente `http://localhost:5173`.

## Generar evidencias

En el panel **Vistas y evidencias**, seleccionar **Generar PDF (3 capturas)**. En la pestaña nueva, elegir **Imprimir / guardar PDF** y después **Guardar como PDF**.

Las tres capturas muestran el mismo Torus con la textura de madera y el fondo HDR original.

## Compilar

```powershell
npm run build
```
