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
 * MeshPhysicalMaterial
 */
// Base material
const material = new THREE.MeshPhysicalMaterial()
material.metalness = 0
material.roughness = 0.15


gui.add(material, 'metalness').min(0).max(1).step(0.0001)
gui.add(material, 'roughness').min(0).max(1).step(0.0001)


material.transmission = 1
material.ior = 1.5
material.thickness = 0.5

gui.add(material, 'transmission').min(0).max(1).step(0.0001)
gui.add(material, 'ior').min(1).max(10).step(0.0001)
gui.add(material, 'thickness').min(0).max(1).step(0.0001)

// Material independiente: madera únicamente para el toroide.
const woodMaterial = new THREE.MeshPhysicalMaterial({
    map: doorColorTexture,
    normalMap: doorNormalTexture,
    roughnessMap: doorRoughnessTexture,
    aoMap: doorAmbientOcclusionTexture,
    metalness: 0,
    roughness: 0.75,
    transmission: 0,
    clearcoat: 0.15,
    clearcoatRoughness: 0.45
})
woodMaterial.normalScale.set(0.65, 0.65)
const woodFolder = gui.addFolder('Torus - madera')
woodFolder.add(woodMaterial, 'roughness', 0, 1, 0.01).name('Rugosidad')
woodFolder.add(woodMaterial, 'clearcoat', 0, 1, 0.01).name('Barniz')
woodFolder.add(woodMaterial.normalScale, 'x', 0, 2, 0.05).name('Relieve').onChange(value => {
    woodMaterial.normalScale.y = value
})

// Objects
const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 64, 64),
    material
)
sphere.position.x = - 1.5

const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1, 100, 100),
    material
)

const torus = new THREE.Mesh(
    new THREE.TorusGeometry(0.3, 0.2, 64, 128),
    woodMaterial
)
torus.position.x = 1.5

scene.add(sphere, plane, torus)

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
camera.position.set(0, 0.7, 4.6)
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Vistas y evidencias: las imágenes se toman del render real de Three.js.
 */
const views = [
    { title: 'Vista general', position: [0, 0.7, 4.6], target: [0, 0, 0], rotation: [0.1, 0.15, 0] },
    { title: 'Detalle frontal del toroide', position: [1.5, 0.15, 1.45], target: [1.5, 0, 0], rotation: [0, 0, 0] },
    { title: 'Detalle oblicuo del toroide', position: [2.65, 0.75, 1.45], target: [1.5, 0, 0], rotation: [0.25, 0.25, 0] }
]
const animation = { running: true }
function showView(view) {
    camera.position.set(...view.position)
    controls.target.set(...view.target)
    camera.lookAt(controls.target)
    controls.update()
}
const evidenceFolder = gui.addFolder('Vistas y evidencias')
evidenceFolder.add(animation, 'running').name('Animación')
const actions = {
    general: () => showView(views[0]),
    frontal: () => showView(views[1]),
    oblicua: () => showView(views[2]),
    pdf: captureEvidence
}
evidenceFolder.add(actions, 'general').name('1. Vista general')
evidenceFolder.add(actions, 'frontal').name('2. Vista frontal')
evidenceFolder.add(actions, 'oblicua').name('3. Vista oblicua')
evidenceFolder.add(actions, 'pdf').name('Preparar PDF (3 capturas)')

function captureEvidence() {
    // No capturar hasta que las texturas y el HDR estén cargados.
    if (!scene.environment || !doorColorTexture.image || !doorNormalTexture.image ||
        !doorRoughnessTexture.image || !doorAmbientOcclusionTexture.image) {
        window.alert('Espera a que se carguen las texturas y el entorno.')
        return
    }
    const report = window.open('', '_blank')
    if (!report) {
        window.alert('Permite las ventanas emergentes para generar el PDF.')
        return
    }
    const oldPosition = camera.position.clone()
    const oldQuaternion = camera.quaternion.clone()
    const oldRotation = torus.rotation.clone()
    let images
    try {
        images = views.map(view => {
            torus.rotation.set(...view.rotation)
            camera.position.set(...view.position)
            camera.lookAt(...view.target)
            renderer.render(scene, camera)
            return renderer.domElement.toDataURL('image/png')
        })
    } catch (error) {
        report.close()
        console.error(error)
        window.alert('No se pudieron capturar las imágenes.')
        return
    } finally {
        camera.position.copy(oldPosition)
        camera.quaternion.copy(oldQuaternion)
        torus.rotation.copy(oldRotation)
        renderer.render(scene, camera)
    }
    report.document.open()
    report.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Parcial 02 - Evidencias</title><style>' +
        'body{font:16px Arial,sans-serif;color:#222;margin:24px}section{margin:0 auto 24px;max-width:1100px}h1{font-size:24px}h2{font-size:18px}img{display:block;width:100%;max-height:130mm;object-fit:contain}button{padding:10px 18px;cursor:pointer}input{font:inherit;border:0;border-bottom:1px solid #888;width:300px}@page{size:A4 landscape;margin:12mm}@media print{body{margin:0}button,.hint{display:none}section{break-after:page;margin:0}section:last-child{break-after:auto}h1{margin:0 0 3mm}h2,p{margin:2mm 0}img{max-height:130mm}input{width:250px}}' +
        '</style></head><body><button id="print">Imprimir / guardar PDF</button><p class="hint">Completa tu nombre y cédula si corresponde; luego selecciona Guardar como PDF.</p>' +
        images.map((src, index) => '<section><h1>Sistemas Gráficos - Parcial 02</h1>' +
            (index === 0 ? '<p>Estudiante: <input aria-label="Estudiante"> &nbsp; Cédula: <input aria-label="Cédula"></p>' : '') +
            '<h2>Captura ' + (index + 1) + ' de 3: ' + views[index].title + '</h2><img alt="' + views[index].title + '" src="' + src + '"><p>Problema 3 - Textura de madera aplicada al toroide.</p></section>').join('') +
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
    if (animation.running) {
    sphere.rotation.y = 0.1 * elapsedTime
    plane.rotation.y = 0.1 * elapsedTime
    torus.rotation.y = 0.1 * elapsedTime

    sphere.rotation.x = - 0.15 * elapsedTime
    plane.rotation.x = - 0.15 * elapsedTime
    torus.rotation.x = - 0.15 * elapsedTime

    }

    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()