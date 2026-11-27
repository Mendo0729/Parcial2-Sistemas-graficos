# Parcial 02 - Sistemas Gráficos

**Problema asignado:** 3  
**Identificación:** últimos cuatro dígitos 1302  
**Objeto:** un único Torus (toroide)  
**Requisito:** aplicar textura de madera.

## Qué contiene esta versión

- La escena contiene únicamente un toroide. No se crean esfera ni plano.
- La textura de madera se genera localmente mediante `CanvasTexture`.
- Se utiliza un mapa de relieve para resaltar las vetas.
- La interfaz permite modificar rugosidad, relieve y repetición de la textura.
- Se incluyen tres vistas y una función para preparar un PDF con tres capturas del render.

## Ejecutar en Windows

1. Instalar Node.js LTS.
2. Descomprimir el proyecto y abrir la carpeta en Visual Studio Code.
3. Abrir una terminal en la carpeta donde está `package.json`.
4. Ejecutar:

```powershell
npm install
npm run dev
```

5. Abrir la dirección local que muestra Vite, normalmente `http://localhost:5173`.

## Generar las evidencias

En el panel de controles, abrir **Vistas y evidencias** y pulsar **Generar PDF (3 capturas)**. En la pestaña nueva, seleccionar **Imprimir / guardar PDF** y elegir **Guardar como PDF**.

Las tres páginas muestran el mismo y único toroide desde vistas general, frontal y oblicua.

## Validar compilación

```powershell
npm run build
```

No es necesario instalar Blender ni descargar texturas externas para ejecutar esta versión.
