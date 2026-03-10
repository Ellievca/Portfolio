import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { initScramble } from './scramble.js';

// Creating a scene
const scene = new THREE.Scene();
// FOV, aspect ratio, near clipping pane, far clipping pane
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);

// Environment map
const hdrLoader = new HDRLoader();
hdrLoader.load('/studio.hdr', (texture) => {
  texture.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = texture;
});


const renderer = new THREE.WebGLRenderer({ alpha: true });
renderer.setAnimationLoop(animate);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.style.cssText = 'position:fixed;top:0;left:0;z-index:1;pointer-events:none;';
document.body.appendChild(renderer.domElement);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});


// Chrome effect
const material = new THREE.MeshStandardMaterial({color:0xaaaaaa, metalness:1.0, roughness:0, transparent:true});

// Lighting
const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(5,5,5);
scene.add(light); 

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

camera.position.z = 5; // added to default coordinates (0,0,0), so move camera out to 5


let textMesh; // make textMesh accessible everywhere

const fontLoader = new FontLoader();
fontLoader.load('/fonts/Righteous_Regular.json',
  (font) => {
    const textGeometry = new TextGeometry('ELLIE CARRON', {
      font: font, size:0.9, depth:0.2, bevelEnabled:true, bevelThickness:0.05, bevelSize:0.03, bevelSegments:18
    });

    textGeometry.center();

    textMesh = new THREE.Mesh(textGeometry, material);
    scene.add(textMesh);
  }
)

// spheres.
const spheres = [];

for (let i = 0; i < 60; i++) {
  const radius = Math.random() * 0.4 + 0.05;
  const geometry = new THREE.SphereGeometry(radius,32,32);
  const sphere = new THREE.Mesh(geometry, material);

  sphere.position.x = (Math.random()-0.5)*20;
  sphere.position.y = (Math.random()-0.5)*10;
  sphere.position.z = (Math.random()-0.5)*10-2; // to push spheres behind text

  sphere.userData.offset = Math.random() * Math.PI * 2;
  sphere.userData.baseX = sphere.position.x; // store starting position
  sphere.userData.baseY = sphere.position.y;
  sphere.userData.velX = 0;
  sphere.userData.velY = 0;

  scene.add(sphere);
  spheres.push(sphere);
}

// Scroll tracking
let scrollProgress = 0;
window.addEventListener('scroll', () => {
  scrollProgress = Math.min(window.scrollY / window.innerHeight, 1);
});

// Mouse tracking
const mouse = new THREE.Vector2(99999, 99999); // start offscreen
window.addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

// Variables for animation
const speedt = 0.0009; // text
const speeds = 0.001; // spheres
const amplitudet = 0.08;
const amplitudes = 0.1;

// Animation loop
function animate(time) {
  // Scroll animations
  const ease = scrollProgress * scrollProgress * (3 - 2 * scrollProgress);
  material.opacity = 1 - ease;
  camera.position.z = 5 - ease * 3; // zoom forward into the scene

  if (textMesh) {
    textMesh.position.y = Math.sin(time*speedt)*amplitudet + ease * 4;
  }
  
  // Project mouse to world space
  const mouseVec = new THREE.Vector3(mouse.x, mouse.y, 0.5);
  mouseVec.unproject(camera);
  const dir = mouseVec.sub(camera.position).normalize();
  const dist = -camera.position.z / dir.z;
  const mouseWorld = camera.position.clone().add(dir.multiplyScalar(dist));

  // Repel spheres from mouse
  const repelRadius = 2.5;
  const repelStrength = 0.05;
  const springStrength = 0.025;
  const damping =0.75;

  spheres.forEach(sphere => {
    const dx = sphere.position.x - mouseWorld.x;
    const dy = sphere.position.y - mouseWorld.y;
    const d = Math.sqrt(dx * dx + dy * dy);

    if (d < repelRadius && d > 0) {
      const force = ((repelRadius - d) / repelRadius) * repelStrength;
      sphere.userData.velX += (dx / d) * force;
      sphere.userData.velY += (dy / d) * force;
    }

    // Spring spheres back to original position
    const floatY = sphere.userData.baseY + Math.sin(time * speeds + sphere.userData.offset) * amplitudes - ease * 5;
    sphere.userData.velX += (sphere.userData.baseX - sphere.position.x) * springStrength;
    sphere.userData.velY += (floatY - sphere.position.y) * springStrength;

    sphere.userData.velX *= damping;
    sphere.userData.velY *= damping;
    
    sphere.position.x += sphere.userData.velX;
    sphere.position.y += sphere.userData.velY;
  })
  renderer.render(scene, camera);
}

initScramble();
