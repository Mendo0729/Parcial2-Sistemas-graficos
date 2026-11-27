import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import GUI from 'lil-gui'

/**
 * Parcial 02 - Problema 3
 * Un único objeto: TORUS con textura de madera.
 * La textura se genera localmente con CanvasTexture, sin depender de archivos externos.
 */

const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()
scene.background = new THREE.Color('#171c24')

/**
 * Textura procedural de madera.
 */
function createWoodTextures() {
    const width = 1024
    const height = 512

    const colorCanvas = document.createElement('canvas')
    colorCanvas.width = width
    colorCanvas.height = height
    const ctx = colorCanvas.getContext('2d')

    const base = ctx.createLinearGradient(0, 0, 0, height)
    base.addColorStop(0, '#5d321d')
    base.addColorStop(0.18, '#a76535')
    base.addColorStop(0.42, '#c1844d')
    base.addColorStop(0.68, '#8a4d29')
    base.addColorStop(1, '#4e2b1b')
    ctx.fillStyle = base
    ctx.fillRect(0, 0, width, height)

    // Vetas largas, con variaciones orgánicas.
    for (let i = 0; i < 190; i++) {
        const y = Math.random() * height
        const amplitude = 1 + Math.random() * 8
        const frequency = 0.004 + Math.random() * 0.018
        ctx.beginPath()
        for (let x = 0; x <= width; x += 8) {
            const wave = Math.sin(x * frequency + i) * amplitude
            const fine = Math.sin(x * 0.075 + i * 2) * 1.2
            const py = y + wave + fine
            if (x === 0) ctx.moveTo(x, py)
            else ctx.lineTo(x, py)
        }
        const alpha = 0.08 + Math.random() * 0.2
        ctx.strokeStyle = Math.random() > 0.48
            ? 'rgba( fifty,  twenty,  ten, 0.1)'.replace(' fifty,  twenty,  ten', '70, 32, 15')
            : 'rgba(255, 196, 125, 0.18)'
        ctx.globalAlpha = alpha
        ctx.lineWidth = 0.4 + Math.random() * 2.2
        ctx.stroke()
    }
    ctx.globalAlpha = 1

    // Nudos discretos para dar apariencia de madera natural.
    for (let i = 0; i < 8; i++) {
        const x = 60 + Math.random() * (width - 120)
        const y = 35 + Math.random() * (height - 70)
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(1.8, 0.55)
        for (let ring = 0; ring < 5; ring++) {
            ctx.beginPath()
            ctx.ellipse(0, 0, 5 + ring * 5, 3 + ring * 3, 0, 0, Math.PI * 2)
            ctx.strokeStyle = ring % 2 ? 'rgba(70,35,18,0.22)' : 'rgba(238,174,111,0.22)'
            ctx.lineWidth = 1.5
            ctx.stroke()
        }
        ctx.restore()
    }

    const bumpCanvas = document.createElement('canvas')
    bumpCanvas.width = width
    bumpCanvas.height = height
    const bumpCtx = bumpCanvas.getContext('2d')
    bumpCtx.fillStyle = '#808080'
    bumpCtx.fillRect(0, 0, width, height)
    for (let i = 0; i < 240; i++) {
        const y = Math.random() * height
        bumpCtx.beginPath()
        bumpCtx.moveTo(0, y)
        for (let x = 0; x <= width; x += 10) {
            bumpCtx.lineTo(x, y + Math.sin(x * 0.012 + i) * (1 + Math.random() * 3))
        }
        bumpCtx.strokeStyle = i % 2 ? 'rgba(25,25,25,0.22)' : 'rgba(245,245,245,0.2)'
        bumpCtx.lineWidth = 0.5 + Math.random() * 1.4
        bumpCtx.stroke()
    }

    const colorTexture = new THREE.CanvasTexture(colorCanvas)
    colorTexture.colorSpace = THREE.SRGBColorSpace
    colorTexture.wrapS = THREE.RepeatWrapping
    colorTexture.wrapT = THREE.RepeatWrapping
    colorTexture.repeat.set(2, 1)
    colorTexture.anisotropy = 8

    const bumpTexture = new THREE.CanvasTexture(bumpCanvas)
    bumpTexture.wrapS = THREE.RepeatWrapping
    bumpTexture.wrapT = THREE.RepeatWrapping
    bumpTexture.repeat.set(2, 1)
    bumpTexture.anisotropy = 8

    return { colorTexture, bumpTexture }
}

const { colorTexture, bumpTexture } = createWoodTextures()

/**
 * Material de madera.
 */
const woodMaterial = new THREE.MeshStandardMaterial({
    map: colorTexture,
    bumpMap: bumpTexture,
    bumpScale: 0.035,
    roughness: 0.72,
    metalness: 0.0
})

/**
 * ÚNICO objeto 3D del parcial: TORUS.
 */
const torus = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.34, 64, 192),
    woodMaterial
)
scene.add(torus)

/**
 * Iluminación (no agrega objetos geométricos adicionales).
 */
const ambientLight = new THREE.AmbientLight(0xffffff, 1.15)
scene.add(ambientLight)

const keyLight = new THREE.DirectionalLight(0xffe0bd, 3.0)
keyLight.position.set(-3, 4, 5)
scene.add(keyLight)

const fillLight = new THREE.DirectionalLight(0xffffff, 1.2)
fillLight.position.set(4, -2, 2)
scene.add(fillLight)

/**
 * Tamaño y cámara.
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

const camera = new THREE.PerspectiveCamera(45, sizes.width / sizes.height, 0.1, 100)
camera.position.set(0, 0.35, 3.7)
scene.add(camera)

const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
controls.target.set(0, 0, 0)

/**
 * Renderizador.
 */
const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15

window.addEventListener('resize', () => {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Controles de material y evidencias.
 */
const settings = {
    animate: true,
    roughness: woodMaterial.roughness,
    bumpScale: woodMaterial.bumpScale,
    textureRepeat: 2
}

const gui = new GUI({ title: 'Parcial 02 - Torus de madera' })
gui.add(settings, 'animate').name('Rotación')
gui.add(settings, 'roughness', 0.2, 1, 0.01).name('Rugosidad').onChange(value => {
    woodMaterial.roughness = value
})
gui.add(settings, 'bumpScale', 0, 0.12, 0.001).name('Relieve').onChange(value => {
    woodMaterial.bumpScale = value
})
gui.add(settings, 'textureRepeat', 1, 5, 0.1).name('Repetición textura').onChange(value => {
    colorTexture.repeat.set(value, value / 2)
    bumpTexture.repeat.set(value, value / 2)
})

const views = [
    { title: 'Vista general del toroide', position: [0, 0.35, 3.7], rotation: [0.08, 0.2, 0] },
    { title: 'Vista frontal del toroide', position: [0, 0, 2.65], rotation: [0, 0, 0] },
    { title: 'Vista oblicua del toroide', position: [1.65, 0.7, 2.8], rotation: [0.3, 0.55, 0.08] }
]

function showView(view) {
    torus.rotation.set(...view.rotation)
    camera.position.set(...view.position)
    controls.target.set(0, 0, 0)
    camera.lookAt(0, 0, 0)
    controls.update()
}

const actions = {
    general: () => showView(views[0]),
    frontal: () => showView(views[1]),
    oblicua: () => showView(views[2]),
    pdf: captureEvidence
}

const evidenceFolder = gui.addFolder('Vistas y evidencias')
evidenceFolder.add(actions, 'general').name('1. Vista general')
evidenceFolder.add(actions, 'frontal').name('2. Vista frontal')
evidenceFolder.add(actions, 'oblicua').name('3. Vista oblicua')
evidenceFolder.add(actions, 'pdf').name('Generar PDF (3 capturas)')

function captureEvidence() {
    const report = window.open('', '_blank')
    if (!report) {
        window.alert('Permite las ventanas emergentes para generar el PDF.')
        return
    }

    const oldPosition = camera.position.clone()
    const oldQuaternion = camera.quaternion.clone()
    const oldTarget = controls.target.clone()
    const oldRotation = torus.rotation.clone()
    const images = []

    try {
        views.forEach(view => {
            torus.rotation.set(...view.rotation)
            camera.position.set(...view.position)
            controls.target.set(0, 0, 0)
            camera.lookAt(0, 0, 0)
            renderer.render(scene, camera)
            images.push(renderer.domElement.toDataURL('image/png'))
        })
    } catch (error) {
        report.close()
        console.error(error)
        window.alert('No se pudieron capturar las imágenes.')
        return
    } finally {
        camera.position.copy(oldPosition)
        camera.quaternion.copy(oldQuaternion)
        controls.target.copy(oldTarget)
        torus.rotation.copy(oldRotation)
        controls.update()
        renderer.render(scene, camera)
    }

    report.document.open()
    report.document.write(
        '<!doctype html><html lang="es"><head><meta charset="utf-8">' +
        '<title>Evidencias - Parcial 02 - 1302</title><style>' +
        'body{font:15px Arial,sans-serif;color:#222;margin:20px}' +
        'section{max-width:1100px;margin:0 auto 24px}' +
        'h1{font-size:22px;margin:0 0 8px}h2{font-size:17px;margin:8px 0}' +
        'img{display:block;width:100%;max-height:130mm;object-fit:contain}' +
        'button{padding:10px 18px;cursor:pointer}.hint{color:#555}' +
        '@page{size:A4 landscape;margin:12mm}' +
        '@media print{body{margin:0}button,.hint{display:none}' +
        'section{break-after:page;margin:0}section:last-child{break-after:auto}}' +
        '</style></head><body><button id="print">Imprimir / guardar PDF</button>' +
        '<p class="hint">Selecciona "Guardar como PDF" en el diálogo de impresión.</p>' +
        images.map((src, index) =>
            '<section><h1>Universidad Tecnológica de Panamá - Sistemas Gráficos</h1>' +
            '<h2>Parcial 02 | Problema 3 | Cédula terminación: 1302</h2>' +
            '<h2>Captura ' + (index + 1) + ' de 3: ' + views[index].title + '</h2>' +
            '<img alt="' + views[index].title + '" src="' + src + '">' +
            '<p>Textura de madera aplicada al único objeto de la escena: Torus.</p></section>'
        ).join('') +
        '</body></html>'
    )
    report.document.close()
    report.document.getElementById('print').addEventListener('click', () => report.print())
}

/**
 * Animación.
 */
const clock = new THREE.Clock()
function tick() {
    const delta = clock.getDelta()
    if (settings.animate) {
        torus.rotation.y += delta * 0.22
    }
    controls.update()
    renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}
tick()
