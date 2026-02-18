// Scene, camera, renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Lighting
const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 5, 5);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
scene.add(directionalLight);

// Sun in the background
const sunGeometry = new THREE.SphereGeometry(5, 32, 32);
const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00, emissive: 0x444400 });
const sun = new THREE.Mesh(sunGeometry, sunMaterial);
sun.position.set(0, 0, -20); // Far in the background
scene.add(sun);

// iPad group
const ipadGroup = new THREE.Group();
scene.add(ipadGroup);

// Body (thin rectangle with rounded corners via subdivided box)
const bodyGeometry = new THREE.BoxGeometry(1.2, 0.8, 0.05, 4, 4, 4); // Subdivided for smoother edges
const bodyMaterial = new THREE.MeshPhysicalMaterial({ color: 0xc0c0c0, metalness: 0.8, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 });
const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
body.castShadow = true;
body.receiveShadow = true;
ipadGroup.add(body);

// Screen (slightly inset glass)
const screenGeometry = new THREE.PlaneGeometry(1.1, 0.7);
const screenMaterialOff = new THREE.MeshPhysicalMaterial({ color: 0x000000, transparent: true, opacity: 0.1, metalness: 0.1, roughness: 0.1 });
const screenMaterialOn = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, metalness: 0.1, roughness: 0.1 });
const screen = new THREE.Mesh(screenGeometry, screenMaterialOff);
screen.position.set(0, 0, 0.026);
screen.castShadow = true;
screen.receiveShadow = true;
ipadGroup.add(screen);

// Front camera (small cylinder)
const cameraGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.01, 8);
const cameraMaterial = new THREE.MeshLambertMaterial({ color: 0x222222 });
const frontCamera = new THREE.Mesh(cameraGeometry, cameraMaterial);
frontCamera.position.set(0, 0.3, 0.026);
frontCamera.rotation.x = Math.PI / 2;
ipadGroup.add(frontCamera);

// Side buttons (power and volume)
const buttonGeometry = new THREE.BoxGeometry(0.02, 0.1, 0.02);
const buttonMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
const powerButton = new THREE.Mesh(buttonGeometry, buttonMaterial);
powerButton.position.set(0.6, 0, 0);
ipadGroup.add(powerButton);
const volumeButton = new THREE.Mesh(buttonGeometry, buttonMaterial);
volumeButton.position.set(-0.6, 0, 0);
ipadGroup.add(volumeButton);

// Home button (circle on bottom)
const homeGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.01, 16);
const homeMaterial = new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 0.5, roughness: 0.5 });
const homeButton = new THREE.Mesh(homeGeometry, homeMaterial);
homeButton.position.set(0, -0.35, 0.026);
homeButton.rotation.x = Math.PI / 2;
ipadGroup.add(homeButton);

// Controls
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
camera.position.set(0, 0, 2);

// Screen interface elements (when on)
let screenOn = false;
const interfaceGroup = new THREE.Group();
interfaceGroup.visible = false;
ipadGroup.add(interfaceGroup);

// App icons (simple planes)
const iconGeometry = new THREE.PlaneGeometry(0.1, 0.1);
const iconMaterial = new THREE.MeshBasicMaterial({ color: 0x007aff });
for (let i = 0; i < 6; i++) {
    const icon = new THREE.Mesh(iconGeometry, iconMaterial.clone());
    icon.position.set((i % 3 - 1) * 0.2, Math.floor(i / 3) * 0.2 - 0.1, 0.027);
    interfaceGroup.add(icon);
}

// Home indicator (bottom bar)
const indicatorGeometry = new THREE.PlaneGeometry(0.3, 0.02);
const indicatorMaterial = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5 });
const indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
indicator.position.set(0, -0.32, 0.027);
interfaceGroup.add(indicator);

// Raycaster for tap detection
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// Tap event
function onMouseClick(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(screen);
    if (intersects.length > 0) {
        screenOn = !screenOn;
        screen.material = screenOn ? screenMaterialOn : screenMaterialOff;
        interfaceGroup.visible = screenOn;
    }
}
window.addEventListener('click', onMouseClick);

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    if (screenOn) {
        // Animate icons (pulse)
        interfaceGroup.children.forEach((child, index) => {
            if (child.geometry.type === 'PlaneGeometry' && child !== indicator) {
                child.scale.setScalar(1 + 0.1 * Math.sin(Date.now() * 0.005 + index));
            }
        });
    }
    renderer.render(scene, camera);
}
animate();

// Responsive resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});