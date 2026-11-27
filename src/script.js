import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import GUI from 'lil-gui'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'

/**
 * Debug
 */
const gui = new GUI()

/**
 * Base
 */
// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Textures
 */
const textureLoader = new THREE.TextureLoader()

const doorColorTexture = textureLoader.load('./textures/door/color.jpg')
const doorAlphaTexture = textureLoader.load('./textures/door/alpha.jpg')
const doorAmbientOcclusionTexture = textureLoader.load('./textures/door/ambientOcclusion.jpg')
const doorHeightTexture = textureLoader.load('./textures/door/height.jpg')
const doorNormalTexture = textureLoader.load('./textures/door/normal.jpg')
const doorMetalnessTexture = textureLoader.load('./textures/door/metalness.jpg')
const doorRoughnessTexture = textureLoader.load('./textures/door/roughness.jpg')
const matcapTexture = textureLoader.load('./textures/matcaps/8.png')
const gradientTexture = textureLoader.load('./textures/gradients/5.jpg')

doorColorTexture.colorSpace = THREE.SRGBColorSpace
matcapTexture.colorSpace = THREE.SRGBColorSpace



/**
 * Environment map
 */
const rgbeLoader = new RGBELoader()
rgbeLoader.load('./textures/environmentMap/2k.hdr', (environmentMap) =>
{
    environmentMap.mapping = THREE.EquirectangularReflectionMapping

    scene.background = environmentMap
    scene.environment = environmentMap
})


/**
 * Material de madera para el Torus.
 * Se conservan las texturas originales y el fondo HDR del proyecto.
 */
const woodMaterial = new THREE.MeshPhysicalMaterial({
    map: doorColorTexture,
    normalMap: doorNormalTexture,
    roughnessMap: doorRoughnessTexture,
    aoMap: doorAmbientOcclusionTexture,
    bumpMap: doorHeightTexture,
    bumpScale: 0.025,
    metalness: 0,
    roughness: 0.78,
    transmission: 0,
    clearcoat: 0.12,
    clearcoatRoughness: 0.55
})

const woodFolder = gui.addFolder('Torus - madera')
woodFolder.add(woodMaterial, 'roughness', 0, 1, 0.01).name('Rugosidad')
woodFolder.add(woodMaterial, 'bumpScale', 0, 0.08, 0.001).name('Relieve')
woodFolder.add(woodMaterial, 'clearcoat', 0, 1, 0.01).name('Barniz')

// Único objeto de la escena: Torus con textura de madera.
const torusGeometry = new THREE.TorusGeometry(0.3, 0.2, 64, 128)
torusGeometry.setAttribute('uv2', new THREE.BufferAttribute(torusGeometry.attributes.uv.array, 2))
const torus = new THREE.Mesh(torusGeometry, woodMaterial)
torus.position.x = 1.5

scene.add(torus)

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.x = 1
camera.position.y = 1
camera.position.z = 2
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    preserveDrawingBuffer: true
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))


/**
 * Vistas para las tres evidencias del mismo Torus.
 * El entorno HDR original permanece como fondo y reflexión.
 */
const views = [
    { title: 'Vista general del Torus', position: [1, 1, 2], target: [1.5, 0, 0], rotation: [0.1, 0.15, 0] },
    { title: 'Vista frontal del Torus', position: [1.5, 0.15, 1.5], target: [1.5, 0, 0], rotation: [0, 0, 0] },
    { title: 'Vista oblicua del Torus', position: [2.6, 0.75, 1.5], target: [1.5, 0, 0], rotation: [0.25, 0.25, 0] }
]

function showView(view) {
    torus.rotation.set(...view.rotation)
    camera.position.set(...view.position)
    controls.target.set(...view.target)
    camera.lookAt(controls.target)
    controls.update()
}

const evidenceFolder = gui.addFolder('Vistas y evidencias')
const evidenceActions = {
    general: () => showView(views[0]),
    frontal: () => showView(views[1]),
    oblicua: () => showView(views[2]),
    pdf: captureEvidence
}
evidenceFolder.add(evidenceActions, 'general').name('1. Vista general')
evidenceFolder.add(evidenceActions, 'frontal').name('2. Vista frontal')
evidenceFolder.add(evidenceActions, 'oblicua').name('3. Vista oblicua')
evidenceFolder.add(evidenceActions, 'pdf').name('Generar PDF (3 capturas)')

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
            controls.target.set(...view.target)
            camera.lookAt(controls.target)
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
    report.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Evidencias - Parcial 02 - 1302</title><style>' +
        'body{font:15px Arial,sans-serif;color:#222;margin:20px}section{max-width:1100px;margin:0 auto 24px}h1{font-size:22px;margin:0 0 8px}h2{font-size:17px;margin:8px 0}img{display:block;width:100%;max-height:130mm;object-fit:contain}button{padding:10px 18px;cursor:pointer}.hint{color:#555}@page{size:A4 landscape;margin:12mm}@media print{body{margin:0}button,.hint{display:none}section{break-after:page;margin:0}section:last-child{break-after:auto}}' +
        '</style></head><body><button id="print">Imprimir / guardar PDF</button><p class="hint">Selecciona "Guardar como PDF" en el diálogo de impresión.</p>' +
        images.map((src, index) => '<section><h1>Sistemas Gráficos - Parcial 02</h1><h2>Problema 3 | Cédula terminación: 1302</h2><h2>Captura ' + (index + 1) + ' de 3: ' + views[index].title + '</h2><img alt="' + views[index].title + '" src="' + src + '"><p>Textura de madera aplicada al único objeto: Torus. Se conserva el fondo HDR original.</p></section>').join('') +
        '</body></html>')
    report.document.close()
    report.document.getElementById('print').addEventListener('click', () => report.print())
}

/**
 * Animate
 */
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    // Update objects
    torus.rotation.y = 0.1 * elapsedTime

    torus.rotation.x = - 0.15 * elapsedTime

    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()