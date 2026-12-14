import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

// Scene setup

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050914);
scene.fog = new THREE.FogExp2(0x050914, 0.028);

const camera = new THREE.PerspectiveCamera(
    75, innerWidth / innerHeight, 0.1, 120
);

camera.position.set(0.2, 1.65, 2.9);
camera.rotation.order = 'YXZ';

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

document.body.appendChild(renderer.domElement);

const bedroom = new THREE.Group();
const hallway = new THREE.Group();
const voidWorld = new THREE.Group();

scene.add(bedroom, hallway, voidWorld);
voidWorld.visible = false;

// 3D object helpers

function box(parent, w, h, d, x, y, z, color, metal = 0) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({
            color,
            roughness: 0.83,
            metalness: metal
        })
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    return mesh;
}

function sphere(parent, r, x, y, z, color, glow = false) {
    const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(r, 24, 16),
        glow
            ? new THREE.MeshBasicMaterial({ color })
            : new THREE.MeshStandardMaterial({ color })
    );

    mesh.position.set(x, y, z);
    parent.add(mesh);

    return mesh;
}

function point(parent, color, intensity, distance, x, y, z) {
    const light = new THREE.PointLight(
        color, intensity, distance
    );

    light.position.set(x, y, z);
    parent.add(light);

    return light;
}

// Rounded pillow geometry

function roundedPillow(parent, w, h, d, x, y, z, color) {
    const shape = new THREE.Shape();
    const r = Math.min(w, d) * 0.17;

    shape.moveTo(-w / 2 + r, -d / 2);
    shape.lineTo(w / 2 - r, -d / 2);
    shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
    shape.lineTo(w / 2, d / 2 - r);
    shape.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
    shape.lineTo(-w / 2 + r, d / 2);
    shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
    shape.lineTo(-w / 2, -d / 2 + r);
    shape.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: h,
        bevelEnabled: true,
        bevelThickness: 0.045,
        bevelSize: 0.075,
        bevelSegments: 4,
        steps: 1,
        curveSegments: 8
    });

    geometry.rotateX(-Math.PI / 2);
    geometry.translate(0, -h / 2, 0);
    geometry.computeVertexNormals();

    const mesh = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({
            color,
            roughness: 1
        })
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    return mesh;
}

// Lighting

const ambient = new THREE.HemisphereLight(
    0x829cc7, 0x202a42, 0.085
);
scene.add(ambient);

const moonlight = new THREE.SpotLight(
    0x9abfff, 31, 15, Math.PI / 3.3, 0.85, 1.15
);

moonlight.position.set(3.5, 3.3, -3.9);
moonlight.target.position.set(-1, 0.4, 1.2);
bedroom.add(moonlight, moonlight.target);
moonlight.castShadow = true;
moonlight.shadow.mapSize.set(1024, 1024);
moonlight.shadow.bias = -0.0001;

point(
    bedroom, 0x648bc5, 0.65, 8,
    1.7, 2.5, -3.4
);

const doorWallGlow = new THREE.SpotLight(
    0x718bbd, 9, 8, Math.PI / 4, 1, 1.6
);

doorWallGlow.position.set(0, 2.4, -2.1);
doorWallGlow.target.position.set(0, 1.4, -4.5);
bedroom.add(doorWallGlow, doorWallGlow.target);

// Bedroom structure

box(bedroom, 10, 0.18, 9, 0, -0.12, 0, 0x48342f);
box(bedroom, 10, 0.15, 9, 0, 3.8, 0, 0x28242f);
box(bedroom, 0.2, 3.8, 9, -5, 1.9, 0, 0x443940);
box(bedroom, 0.2, 3.8, 9, 5, 1.9, 0, 0x443940);
box(bedroom, 10, 3.8, 0.2, 0, 1.9, 4.5, 0x44383c);
box(bedroom, 4.15, 3.8, 0.2, -2.925, 1.9, -4.5, 0x40363d);
box(bedroom, 4.15, 3.8, 0.2, 2.925, 1.9, -4.5, 0x40363d);
box(bedroom, 1.7, 1.2, 0.2, 0, 3.2, -4.5, 0x40363d);

const falseWall = box(
    bedroom, 1.7, 2.6, 0.2,
    0, 1.3, -4.5, 0x40363d
);

// Floorboards

for (let z = -4.15; z < 4.4; z += 0.75) {
    box(
        bedroom, 9.7, 0.018, 0.024,
        0, -0.018, z, 0x705047
    );
}

for (const x of [-4.85, 4.85]) {
    box(
        bedroom, 0.13, 0.23, 8.7,
        x, 0.12, 0, 0x77645e
    );
}

box(bedroom, 9.7, 0.15, 0.14, 0, 0.12, 4.35, 0x77645e);

// Bed

box(bedroom, 3.15, 0.55, 3.75, -2.65, 0.44, 1.2, 0x51382f);
box(bedroom, 3, 0.28, 3.55, -2.65, 0.88, 1.2, 0xb9ada7);
box(bedroom, 3.2, 1.3, 0.25, -2.65, 1.15, 3.25, 0x392b30);

roundedPillow(
    bedroom, 1.12, 0.19, 0.65,
    -3.35, 1.14, 2.55, 0xd7c8b9
);

roundedPillow(
    bedroom, 1.12, 0.19, 0.65,
    -1.95, 1.14, 2.55, 0xd7c8b9
);

box(bedroom, 3.05, 0.13, 2.25, -2.65, 1.1, 0.6, 0x685c82);
box(bedroom, 3.05, 0.035, 0.13, -2.65, 1.19, -0.45, 0x9484a0);

// Nightstand and lamp

box(bedroom, 1, 0.86, 0.85, -3.8, 0.47, -3.82, 0x5c4236);
box(bedroom, 1.1, 0.1, 0.95, -3.8, 0.96, -3.82, 0x80604c);
box(bedroom, 0.16, 0.58, 0.16, -3.8, 1.3, -3.82, 0x8f7254);
box(bedroom, 0.7, 0.4, 0.7, -3.8, 1.76, -3.82, 0x877b70);

// Drawer

const drawerSlide = new THREE.Group();
bedroom.add(drawerSlide);

const drawerFront = box(
    drawerSlide, 0.83, 0.31, 0.09,
    -3.8, 0.65, -3.33, 0x80604c
);

box(drawerSlide, 0.25, 0.045, 0.08, -3.8, 0.65, -3.25, 0xd2b58a, 0.6);
box(drawerSlide, 0.72, 0.055, 0.68, -3.8, 0.49, -3.7, 0x34261f);
box(drawerSlide, 0.055, 0.25, 0.68, -4.13, 0.64, -3.7, 0x594031);
box(drawerSlide, 0.055, 0.25, 0.68, -3.47, 0.64, -3.7, 0x594031);
box(drawerSlide, 0.72, 0.25, 0.055, -3.8, 0.64, -4.02, 0x594031);

const drawerPaper = box(
    drawerSlide, 0.48, 0.012, 0.28,
    -3.8, 0.53, -3.7, 0xe2d1a8
);

drawerPaper.visible = false;

let drawerOpen = false;
let drawerProgress = 0;

// Desk and chair

box(bedroom, 2.35, 0.15, 1, 3.45, 1.16, 1.35, 0x775648);

for (const x of [2.45, 4.45]) {
    for (const z of [1, 1.7]) {
        box(
            bedroom, 0.13, 1.1, 0.13,
            x, 0.55, z, 0x4e392f
        );
    }
}

box(bedroom, 0.9, 0.15, 0.75, 3.15, 0.66, 2.9, 0x57423c);
box(bedroom, 0.9, 1, 0.14, 3.15, 1.2, 3.25, 0x57423c);

// Rug

box(bedroom, 3, 0.025, 2.3, 0.5, 0.015, 1.25, 0x5b4d66);

// Window

box(bedroom, 2.55, 1.85, 0.09, 2.7, 2.43, -4.34, 0x17284b);
box(bedroom, 0.11, 1.9, 0.15, 2.7, 2.43, -4.21, 0x948783);
box(bedroom, 2.6, 0.11, 0.15, 2.7, 2.43, -4.21, 0x948783);

sphere(
    bedroom, 0.23,
    3.45, 2.93, -4.24,
    0xc7d9ff, true
);

for (const x of [1.35, 4.05]) {
    box(
        bedroom, 0.27, 2.2, 0.22,
        x, 2.35, -4.12, 0x4d455f
    );
}

// Wall art

box(bedroom, 1.15, 0.9, 0.12, -3.1, 2.5, -4.28, 0x84654f);
box(bedroom, 0.88, 0.65, 0.13, -3.1, 2.5, -4.19, 0x3b4559);

// Family photograph

const photoCanvas = document.createElement('canvas');
photoCanvas.width = 320;
photoCanvas.height = 400;

const ctx = photoCanvas.getContext('2d');

const bg = ctx.createLinearGradient(0, 0, 0, 400);
bg.addColorStop(0, '#9b8b79');
bg.addColorStop(1, '#49424a');

ctx.fillStyle = bg;
ctx.fillRect(0, 0, 320, 400);

ctx.fillStyle = '#726b68';
ctx.fillRect(24, 45, 272, 300);

ctx.fillStyle = '#aaa094';
ctx.fillRect(45, 65, 230, 130);

ctx.save();
ctx.filter = 'blur(12px)';

const people = [
    { x: 88, y: 195, r: 39, color: '#39353b' },
    { x: 165, y: 165, r: 43, color: '#55494b' },
    { x: 244, y: 195, r: 36, color: '#393a42' }
];

for (const p of people) {
    ctx.fillStyle = p.color;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(p.x, 325, 65, 125, 0, 0, Math.PI * 2);
    ctx.fill();
}

ctx.restore();

ctx.fillStyle = 'rgba(175,145,100,.16)';
ctx.fillRect(0, 0, 320, 400);

ctx.strokeStyle = 'rgba(32,23,27,.83)';
ctx.lineWidth = 5;

for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(118 + i * 10, 118);
    ctx.lineTo(190 - i * 5, 225);
    ctx.stroke();
}

for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = Math.random() > 0.5
        ? '#ffffff12'
        : '#00000018';

    ctx.fillRect(
        Math.random() * 320,
        Math.random() * 400,
        2,
        2
    );
}

const vignette = ctx.createRadialGradient(
    160, 190, 40,
    160, 200, 250
);

vignette.addColorStop(0, '#00000000');
vignette.addColorStop(1, '#171017aa');

ctx.fillStyle = vignette;
ctx.fillRect(0, 0, 320, 400);

const photoTexture = new THREE.CanvasTexture(photoCanvas);
photoTexture.colorSpace = THREE.SRGBColorSpace;

const photoURL = photoCanvas.toDataURL('image/png');

const photoFrame = new THREE.Group();
bedroom.add(photoFrame);

photoFrame.position.set(-4.84, 2.1, 1);
photoFrame.rotation.y = Math.PI / 2;

box(
    photoFrame, 0.85, 1.04, 0.035,
    0, 0, 0, 0x80604d
);

const photoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.91),
    new THREE.MeshBasicMaterial({
        map: photoTexture,
        side: THREE.DoubleSide
    })
);

photoPlane.position.z = 0.025;
photoFrame.add(photoPlane);

// Interactable clues

const interactables = [];

function clue(mesh, id, title, description, kind = 'object') {
    mesh.userData = {
        type: 'clue',
        id,
        title,
        description,
        kind
    };

    interactables.push(mesh);
}

// Clock

const clockCanvas = document.createElement('canvas');
clockCanvas.width = 512;
clockCanvas.height = 512;

const cc = clockCanvas.getContext('2d');

cc.fillStyle = '#bda889';
cc.fillRect(0, 0, 512, 512);

cc.beginPath();
cc.arc(256, 256, 225, 0, Math.PI * 2);
cc.fillStyle = '#e6d8bb';
cc.fill();

cc.lineWidth = 18;
cc.strokeStyle = '#574034';
cc.stroke();

for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;

    cc.beginPath();
    cc.moveTo(
        256 + Math.sin(a) * 180,
        256 - Math.cos(a) * 180
    );
    cc.lineTo(
        256 + Math.sin(a) * 205,
        256 - Math.cos(a) * 205
    );

    cc.lineWidth = 9;
    cc.strokeStyle = '#49362e';
    cc.stroke();
}

cc.fillStyle = '#49362e';
cc.font = 'bold 40px Georgia';
cc.textAlign = 'center';
cc.textBaseline = 'middle';

for (let n = 1; n <= 12; n++) {
    const a = n * Math.PI / 6;

    cc.fillText(
        String(n),
        256 + Math.sin(a) * 155,
        256 - Math.cos(a) * 155
    );
}

function drawHand(a, len, width) {
    cc.beginPath();
    cc.moveTo(256, 256);
    cc.lineTo(
        256 + Math.sin(a) * len,
        256 - Math.cos(a) * len
    );

    cc.lineWidth = width;
    cc.lineCap = 'round';
    cc.strokeStyle = '#352722';
    cc.stroke();
}

drawHand(((3 + 17 / 60) / 12) * Math.PI * 2, 105, 16);
drawHand((17 / 60) * Math.PI * 2, 155, 10);

cc.beginPath();
cc.arc(256, 256, 13, 0, Math.PI * 2);
cc.fillStyle = '#9d7046';
cc.fill();

const clockTexture = new THREE.CanvasTexture(clockCanvas);
clockTexture.colorSpace = THREE.SRGBColorSpace;

box(
    bedroom, 0.8, 0.8, 0.16,
    -1.85, 2.6, -4.26, 0x937058
);

const clockFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.72),
    new THREE.MeshBasicMaterial({
        map: clockTexture,
        side: THREE.DoubleSide
    })
);

clockFace.position.set(-1.85, 2.6, -4.165);
bedroom.add(clockFace);

// Six clues

clue(
    clockFace,
    'clock',
    'THE CLOCK',
    'The hands stopped at 3:17. Something is ticking inside the wall.'
);

clue(
    photoPlane,
    'photo',
    'THE PHOTOGRAPH',
    'A faded family photograph. Three people stand together, but the middle face has been violently scratched out.',
    'photo'
);

clue(
    box(
        bedroom, 0.53, 0.045, 0.38,
        3.4, 1.27, 1.35, 0xe9d6ad
    ),
    'note',
    'THE NOTE',
    'save us please...!',
    'note'
);

clue(
    drawerFront,
    'drawer',
    'THE NIGHTSTAND DRAWER',
    'she watches us every minute...\n\nall lights must be off.\n\nshe will get angry and start yelling loud... we can’t see anything...',
    'drawer'
);

// Newspaper

const newspaper = new THREE.Group();
bedroom.add(newspaper);

newspaper.position.set(1.65, 0.055, -1.6);
newspaper.rotation.y = -0.3;

const newspaperMesh = box(
    newspaper, 0.88, 0.018, 0.66,
    0, 0, 0, 0xb4a17e
);

box(newspaper, 0.76, 0.003, 0.025, 0, 0.012, -0.19, 0x4e4639);
box(newspaper, 0.66, 0.003, 0.018, 0, 0.012, -0.08, 0x62594b);
box(newspaper, 0.66, 0.003, 0.018, 0, 0.012, 0.03, 0x62594b);
box(newspaper, 0.5, 0.003, 0.018, -0.08, 0.012, 0.14, 0x62594b);

clue(
    newspaperMesh,
    'newspaper',
    'THE EVENING CHRONICLE',
    'MISSING WOMAN FOUND DEAD\nJuly 15th, 1891\n\nThe body of a woman who had been reported missing was discovered yesterday under mysterious circumstances.\n\nAuthorities have declined to release further information regarding the investigation.\nResidents have claimed to notice strange disturbances and hear unexplained cries in the surrounding area prior to the discovery.',
    'newspaper'
);

// Journal

clue(
    box(
        bedroom, 0.46, 0.075, 0.34,
        3.8, 1.29, 1.45, 0x77536c
    ),
    'journal',
    'THE JOURNAL',
    'CAMILLE SHELDON\nCAMILLE SHELDON\nCAMILLE SHELDON\nCAMILLE SHELDON\nCAMILLE SHELDON',
    'journal'
);

// Impossible door

const doorGroup = new THREE.Group();
bedroom.add(doorGroup);
doorGroup.visible = false;

box(doorGroup, 0.12, 2.68, 0.18, -0.85, 1.34, -4.47, 0x221b21);
box(doorGroup, 0.12, 2.68, 0.18, 0.85, 1.34, -4.47, 0x221b21);
box(doorGroup, 1.82, 0.13, 0.18, 0, 2.65, -4.47, 0x221b21);

const door = box(
    doorGroup, 1.53, 2.46, 0.13,
    0, 1.24, -4.34, 0x62443b
);

door.userData = { type: 'door' };
interactables.push(door);

const doorUpper = box(
    doorGroup, 1.1, 0.8, 0.06,
    0, 1.83, -4.25, 0x79584b
);

const doorLower = box(
    doorGroup, 1.1, 0.8, 0.06,
    0, 0.77, -4.25, 0x79584b
);

const knob = box(
    doorGroup, 0.13, 0.12, 0.12,
    0.56, 1.22, -4.17, 0xc6a36a, 0.7
);

// Hallway

box(hallway, 1.85, 0.16, 9, 0, -0.12, -9.1, 0x342b35);
box(hallway, 1.85, 0.14, 9, 0, 3.8, -9.1, 0x25232f);

for (const x of [-0.93, 0.93]) {
    box(
        hallway, 0.15, 3.8, 9,
        x, 1.9, -9.1, 0x2b2733
    );
}

for (const z of [-6, -8, -10, -12]) {
    box(hallway, 1.8, 0.1, 0.08, 0, 3.48, z, 0x5a4850);
    box(hallway, 0.035, 2.7, 0.06, -0.985, 1.45, z, 0x51414b);
    box(hallway, 0.035, 2.7, 0.06, 0.985, 1.45, z, 0x51414b);
}

const hallOrb = sphere(
    hallway, 0.32,
    0, 1.2, -12.1,
    0xffe8a0, true
);

const hallGlow = point(
    hallway, 0xffd58c, 21, 7,
    0, 1.2, -12.1
);

// Void world

const voidOrb = sphere(
    voidWorld, 0.34,
    0, 1.55, -3,
    0xffe8a6, true
);

const voidGlow = point(
    voidWorld, 0xffd58b, 18, 7,
    0, 1.55, -3
);

// Watching eyes scattered around the edges of the void.
// Their positions stay well outside Mika's central walking route.
const watchingEyes = [];
const WATCHING_EYE_COUNT = 16;

function moveEyesToRandomEdge(pair) {
    const side = Math.random() < 0.5 ? -1 : 1;

    // Keep the eyes near the outer edges of the space, never in the
    // central route Mika follows toward the orb and the distant door.
    const x = side * (3.15 + Math.random() * 1.0);
    const z = -12.4 + Math.random() * 15.2;
    const y = 1.05 + Math.random() * 1.9;

    pair.position.set(x, y, z);
}

for (let i = 0; i < WATCHING_EYE_COUNT; i++) {
    const pair = new THREE.Group();
    moveEyesToRandomEdge(pair);
    pair.visible = false;
    voidWorld.add(pair);

    const leftHaloMaterial = new THREE.MeshBasicMaterial({
        color: 0xdce8ff,
        transparent: true,
        opacity: 0,
        depthWrite: false
    });

    const rightHaloMaterial = leftHaloMaterial.clone();

    const leftEyeMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false
    });

    const rightEyeMaterial = leftEyeMaterial.clone();

    const leftHalo = new THREE.Mesh(
        new THREE.CircleGeometry(0.14, 24),
        leftHaloMaterial
    );
    leftHalo.position.set(-0.115, 0, -0.025);
    pair.add(leftHalo);

    const rightHalo = new THREE.Mesh(
        new THREE.CircleGeometry(0.14, 24),
        rightHaloMaterial
    );
    rightHalo.position.set(0.115, 0, -0.025);
    pair.add(rightHalo);

    const leftEye = new THREE.Mesh(
        new THREE.SphereGeometry(0.078, 20, 14),
        leftEyeMaterial
    );
    leftEye.scale.set(1.35, 0.55, 0.35);
    leftEye.position.set(-0.115, 0, 0);
    pair.add(leftEye);

    const rightEye = new THREE.Mesh(
        new THREE.SphereGeometry(0.078, 20, 14),
        rightEyeMaterial
    );
    rightEye.scale.set(1.35, 0.55, 0.35);
    rightEye.position.set(0.115, 0, 0);
    pair.add(rightEye);

    watchingEyes.push({
        group: pair,
        leftEye,
        rightEye,
        leftHaloMaterial,
        rightHaloMaterial,
        leftEyeMaterial,
        rightEyeMaterial,
        mode: 'waiting',
        waitUntil: Infinity,
        modeStart: 0,
        fadeStart: 0,
        blinkStart: 0
    });
}

let voidEyesActive = false;

function activateWatchingEyes(time) {
    if (voidEyesActive) return;

    voidEyesActive = true;

    watchingEyes.forEach((eyes, index) => {
        // Let the first few pairs appear quickly, with the rest following
        // at irregular intervals so the darkness feels populated.
        eyes.waitUntil = time + 0.35 + Math.random() * 4.8 + index * 0.12;
    });
}

function smoothStep01(value) {
    const t = THREE.MathUtils.clamp(value, 0, 1);
    return t * t * (3 - 2 * t);
}

function updateWatchingEyes(time) {
    if (!voidEyesActive || phase !== 'void') return;

    for (const eyes of watchingEyes) {
        if (eyes.mode === 'waiting') {
            if (time < eyes.waitUntil) continue;

            moveEyesToRandomEdge(eyes.group);
            eyes.group.visible = true;
            eyes.mode = 'appearing';
            eyes.modeStart = time;

            // Each pair has its own slow blink, followed by a long fade.
            eyes.blinkStart = time + 1.7 + Math.random() * 1.8;
            eyes.fadeStart = time + 4.3 + Math.random() * 2.0;
        }

        // Face the camera without moving the eyes into Mika's path.
        eyes.group.quaternion.copy(camera.quaternion);

        let opacity = 1;

        // Gentle fade-in.
        if (eyes.mode === 'appearing') {
            opacity = smoothStep01((time - eyes.modeStart) / 1.15);

            if (time - eyes.modeStart >= 1.15) {
                eyes.mode = 'visible';
            }
        }

        // One slow, deliberate blink: close, pause, then reopen.
        let blinkAmount = 0;

        const blinkElapsed = time - eyes.blinkStart;
        const blinkDuration = 1.9;

        if (blinkElapsed >= 0 && blinkElapsed <= blinkDuration) {
            const closeDuration = 0.78;
            const holdDuration = 0.28;
            const openDuration = 0.84;

            if (blinkElapsed < closeDuration) {
                blinkAmount = smoothStep01(
                    blinkElapsed / closeDuration
                );
            } else if (blinkElapsed < closeDuration + holdDuration) {
                blinkAmount = 1;
            } else {
                blinkAmount = 1 - smoothStep01(
                    (blinkElapsed - closeDuration - holdDuration) /
                    openDuration
                );
            }
        }

        // The eyes fade away gradually rather than snapping off.
        if (time >= eyes.fadeStart) {
            const fadeProgress = smoothStep01(
                (time - eyes.fadeStart) / 1.75
            );
            opacity *= 1 - fadeProgress;
        }

        const eyeHeight = 0.55 * (1 - blinkAmount * 0.94);

        eyes.leftEye.scale.y = eyeHeight;
        eyes.rightEye.scale.y = eyeHeight;

        eyes.leftEyeMaterial.opacity = opacity;
        eyes.rightEyeMaterial.opacity = opacity;
        eyes.leftHaloMaterial.opacity = opacity * 0.15;
        eyes.rightHaloMaterial.opacity = opacity * 0.15;

        if (time >= eyes.fadeStart + 1.8) {
            eyes.group.visible = false;
            eyes.mode = 'waiting';

            // The next appearance uses a fresh random position around
            // the outer edges, away from the central walking route.
            eyes.waitUntil = time + 1.8 + Math.random() * 5.5;
        }
    }
}

const finalDoorGroup = new THREE.Group();
voidWorld.add(finalDoorGroup);
finalDoorGroup.visible = false;

const finalFrame = box(
    finalDoorGroup, 2.4, 3.25, 0.25,
    0, 1.63, -11, 0x9d7c6c
);

finalFrame.material.emissive.setHex(0x493029);

const finalDoor = box(
    finalDoorGroup, 1.93, 2.9, 0.18,
    0, 1.45, -10.8, 0x765247
);

finalDoor.material.emissive.setHex(0x4a2920);

const finalKnob = box(
    finalDoorGroup, 0.14, 0.14, 0.16,
    0.7, 1.35, -10.65, 0xffdb91, 0.7
);

finalKnob.material.emissive.setHex(0xaa7c36);

point(
    voidWorld, 0xffc991, 30, 17,
    0, 2.7, -10.2
);

// Game state

const keys = {};
const found = new Set();
const raycaster = new THREE.Raycaster();

let phase = 'bedroom';
let doorAppeared = false;
let doorOpened = false;
let awaitingTurn = false;
let commentShown = false;
let finished = false;
let transitioning = false;
let waking = true;
let introDialogueFinished = false;
let openingStarted = false;
let modalOpen = false;
let voidDoorAppeared = false;
let voidOrbTouched = false;
let dialogueTimer;
let noticeTimer;
let pendingDialogue = null;

// HTML elements

const menu = document.getElementById('menu');
const prompt = document.getElementById('prompt');
const dialogue = document.getElementById('dialogue');
const speech = document.getElementById('speech');
const notice = document.getElementById('notice');
const fade = document.getElementById('transition');
const examine = document.getElementById('examine');
const objective = document.getElementById('objective');

// Dialogue

function say(text, duration = 5500, onFinished = null) {
    speech.textContent = text;
    dialogue.style.display = 'block';

    clearTimeout(dialogueTimer);

    dialogueTimer = setTimeout(() => {
        dialogue.style.display = 'none';

        if (onFinished) {
            onFinished();
        }
    }, duration);
}

function notify(text, duration = 3500) {
    notice.textContent = text;
    notice.style.display = 'block';

    clearTimeout(noticeTimer);

    noticeTimer = setTimeout(() => {
        notice.style.display = 'none';
    }, duration);
}

// Examine clues

function openExamination(data) {
    modalOpen = true;

    document.getElementById('examine-title').textContent =
        data.title;

    document.getElementById('examine-text').textContent =
        data.description;

    const img = document.getElementById('examine-image');

    if (data.kind === 'photo') {
        img.src = photoURL;
        img.style.display = 'block';
    } else {
        img.style.display = 'none';
    }

    const card = document.querySelector('.examine-card');

    card.classList.toggle(
        'handwritten',
        ['note', 'drawer', 'journal'].includes(data.kind)
    );

    card.classList.toggle(
        'newspaper',
        data.kind === 'newspaper'
    );

    examine.classList.add('open');
    prompt.style.display = 'none';

    if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock();
    }
}

document.getElementById('close-examine').onclick = () => {
    examine.classList.remove('open');
    modalOpen = false;
    renderer.domElement.requestPointerLock();

    // Show Mika's next thought after the examination window closes.
    if (pendingDialogue) {
        const nextLine = pendingDialogue;
        pendingDialogue = null;
        say(nextLine);
    }
};

// Opening sequence

document.getElementById('start').onclick = () => {
    if (openingStarted) return;

    openingStarted = true;
    menu.style.display = 'none';

    renderer.domElement.requestPointerLock();

    // Hold black screen for 2.5 seconds

    document.getElementById('wake').style.opacity = '1';

    setTimeout(() => {
        // Fade into the bedroom

        document.getElementById('wake').style.opacity = '0';

        setTimeout(() => {
            document.getElementById('wake').style.display = 'none';

            // Mika can look around, but not walk yet

            waking = false;

            say(
                'Ugh... What time is it? My head hurts...',
                6500,
                () => {
                    introDialogueFinished = true;
                }
            );

        }, 3500);

    }, 2500);
};

// Pointer lock and mouse controls

document.addEventListener('pointerlockchange', () => {
    if (finished || transitioning) return;

    menu.style.display = (
        document.pointerLockElement === renderer.domElement ||
        modalOpen
    ) ? 'none' : 'grid';
});

document.addEventListener('mousemove', (e) => {
    if (
        document.pointerLockElement !== renderer.domElement ||
        transitioning ||
        modalOpen ||
        waking
    ) {
        return;
    }

    camera.rotation.y -= e.movementX * 0.0023;

    camera.rotation.x = Math.max(
        -1.45,
        Math.min(
            1.45,
            camera.rotation.x - e.movementY * 0.0023
        )
    );
});

// Keyboard controls

document.addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (e.code === 'KeyE' && !e.repeat) {
        interact();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

window.addEventListener('blur', () => {
    for (const key in keys) {
        keys[key] = false;
    }
});

// Target detection

function visibleInScene(mesh) {
    let obj = mesh;

    while (obj) {
        if (!obj.visible) return false;
        obj = obj.parent;
    }

    return true;
}

function target() {
    raycaster.setFromCamera(
        new THREE.Vector2(0, 0),
        camera
    );

    if (phase === 'void') {
        if (!voidDoorAppeared) {
            const hits = raycaster.intersectObject(voidOrb);

            if (hits.length && hits[0].distance < 4) {
                return {
                    userData: {
                        type: 'voidOrb'
                    }
                };
            }
        }

        if (voidDoorAppeared) {
            const hits = raycaster.intersectObjects(
                finalDoorGroup.children.filter(m => m.isMesh)
            );

            if (hits.length && hits[0].distance < 3.5) {
                return {
                    userData: {
                        type: 'finalDoor'
                    }
                };
            }
        }

        return null;
    }

    if (phase !== 'bedroom') {
        return null;
    }

    const hits = raycaster.intersectObjects(
        interactables.filter(visibleInScene)
    );

    return hits.length && hits[0].distance < 3.2
        ? hits[0].object
        : null;
}

// Object interactions

// The bedroom clues now follow a clearer, guided order.
const bedroomClueOrder = [
    'clock',
    'drawer',
    'note',
    'photo',
    'newspaper',
    'journal'
];

function interact() {
    if (
        document.pointerLockElement !== renderer.domElement ||
        transitioning ||
        modalOpen ||
        waking ||
        !introDialogueFinished
    ) {
        return;
    }

    const selected = target();

    if (!selected) return;

    const data = selected.userData;

    if (data.type === 'voidOrb') {
        revealVoidDoor();
        return;
    }

    if (data.type === 'finalDoor') {
        finishChapter();
        return;
    }

    if (data.type === 'door') {
        if (!doorAppeared) return;

        door.visible = false;
        doorUpper.visible = false;
        doorLower.visible = false;
        knob.visible = false;

        doorOpened = true;

        objective.textContent =
            'OBJECTIVE: Follow the hallway toward the light.';

        say('The door is open... What is this place?');
        return;
    }

    // Previously discovered clues can still be examined again.
    if (found.has(data.id)) {
        openExamination(data);
        return;
    }

    // Guide the player through the bedroom clues in order.
    const nextClue = bedroomClueOrder[found.size];

    if (data.id !== nextClue) {
        const guidance = {
            clock: 'I should find out what time it is first.',
            drawer: 'A dresser... I should take a closer look.',
            note: 'There might be something on the desk.',
            photo: 'I should look at the photograph on the wall.',
            newspaper: 'I need to examine the photograph and the dresser first.',
            journal: 'I should investigate the rest of the room first.'
        };

        say(guidance[nextClue] || 'I should investigate the room first.');
        return;
    }

    // Register the newly discovered clue.
    found.add(data.id);

    if (data.id === 'drawer') {
        drawerOpen = true;
        drawerPaper.visible = true;
    }

    document.getElementById('counter').textContent =
        `CLUES FOUND: ${found.size} / 6`;

    // Set the next objective and Mika's reaction.
    if (data.id === 'clock') {
        objective.textContent =
            'OBJECTIVE: Examine the nightstand drawer.';
    } else if (data.id === 'drawer') {
        objective.textContent =
            'OBJECTIVE: Look at the note on the desk.';
        pendingDialogue =
            'There’s something on the desk...';
    } else if (data.id === 'note') {
        objective.textContent =
            'OBJECTIVE: Examine the photograph on the wall.';
        pendingDialogue =
            'Creepy... There’s a photograph on the wall.';
    } else if (data.id === 'photo') {
        objective.textContent =
            'OBJECTIVE: Read the newspaper on the floor.';
        pendingDialogue =
            'That newspaper... I should take a closer look.';
    } else if (data.id === 'newspaper') {
        objective.textContent =
            'OBJECTIVE: Read the journal on the desk.';
        pendingDialogue =
            'A journal... I wonder who it belongs to.';
    } else if (data.id === 'journal') {
        objective.textContent =
            'OBJECTIVE: Look around. Something has changed.';
    }

    if (
        ['note', 'journal', 'photo', 'drawer', 'newspaper']
            .includes(data.kind)
    ) {
        openExamination(data);
    } else {
        notify(data.description, 6000);
        say('3:17...? That can’t be right. A dresser...?', 6500);
    }

    if (found.size === 6) {
        awaitingTurn = true;
    }
}


// Impossible door appearance

function updateDoor() {
    if (!awaitingTurn) return;

    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);

    if (!doorAppeared && direction.z > 0.35) {
        doorAppeared = true;
        falseWall.visible = false;
        doorGroup.visible = true;
        return;
    }

    if (
        doorAppeared &&
        !commentShown &&
        direction.z < -0.35
    ) {
        commentShown = true;

        say(
            'I swear that wasn’t there before...',
            6500
        );
    }
}

// Transition into the void

function transitionToVoid() {
    if (transitioning) return;

    transitioning = true;
    fade.style.opacity = '1';
    dialogue.style.display = 'none';

    setTimeout(() => {
        phase = 'void';
        activateWatchingEyes(elapsed);

        bedroom.visible = false;
        hallway.visible = false;
        voidWorld.visible = true;

        scene.background.set(0x000000);
        scene.fog = new THREE.FogExp2(0x000000, 0.032);
        ambient.intensity = 0;

        camera.position.set(0, 1.65, 2);
        camera.rotation.set(0, 0, 0);

        document.getElementById('chapter').textContent =
            'CHAPTER 01 — SOMEWHERE ELSE';

        document.getElementById('counter').textContent =
            'FOLLOW THE LIGHT';

        objective.textContent =
            'OBJECTIVE: Approach the glowing orb.';

        fade.style.opacity = '0';

        setTimeout(() => {
            transitioning = false;

            say(
                'Where am I...? The light is still here.',
                6000
            );
        }, 1300);

    }, 1400);
}

// Final glowing orb

function revealVoidDoor() {
    if (voidDoorAppeared) return;

    voidDoorAppeared = true;

    finalDoorGroup.visible = true;
    voidOrb.visible = false;
    voidGlow.visible = false;

    objective.textContent =
        'OBJECTIVE: Approach the door.';

    say(
        'The light is gone... but there’s a door ahead.',
        7500
    );
}

// Chapter ending

function finishChapter() {
    if (!voidDoorAppeared || finished) return;

    finished = true;

    document.exitPointerLock();

    document.getElementById('ending').style.display = 'grid';
}

// Movement and collisions

function canMove(x, z) {
    if (phase === 'void') {
        return (
            Math.abs(x) < 4.5 &&
            z < 3.5 &&
            z > -10.25
        );
    }

    if (z > 4.15 || z < -13.2) {
        return false;
    }

    if (z < -4.12) {
        if (Math.abs(x) > 0.69) return false;
        if (!doorOpened && z < -4.15) return false;

        return true;
    }

    if (Math.abs(x) > 4.65) {
        return false;
    }

    // Bed collision

    if (
        x > -4.5 &&
        x < -0.85 &&
        z > -0.85 &&
        z < 3.35
    ) {
        return false;
    }

    // Desk collision

    if (
        x > 2.25 &&
        x < 4.6 &&
        z > 0.8 &&
        z < 1.95
    ) {
        return false;
    }

    return true;
}

// Main game loop

const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    // Floating hallway orb

    hallOrb.position.y =
        1.2 + Math.sin(elapsed * 1.6) * 0.12;

    hallGlow.position.y = hallOrb.position.y;

    // Floating void orb

    voidOrb.position.y =
        1.55 + Math.sin(elapsed * 1.4) * 0.18;

    voidGlow.position.y = voidOrb.position.y;

    // The watching eyes begin when Mika enters the void.
    updateWatchingEyes(elapsed);

    // Drawer animation

    const drawerTarget = drawerOpen ? 0.58 : 0;

    drawerProgress = THREE.MathUtils.lerp(
        drawerProgress,
        drawerTarget,
        Math.min(1, dt * 8)
    );

    drawerSlide.position.z = drawerProgress;

    // Player controls

    if (
        document.pointerLockElement === renderer.domElement &&
        !finished &&
        !transitioning &&
        !waking &&
        introDialogueFinished &&
        !modalOpen
    ) {
        if (phase === 'bedroom') {
            updateDoor();
        }

        // Mika's movement

        let dx =
            Number(!!keys.KeyD) - Number(!!keys.KeyA);

        let dz =
            Number(!!keys.KeyS) - Number(!!keys.KeyW);

        const len = Math.hypot(dx, dz) || 1;

        dx /= len;
        dz /= len;

        const yaw = camera.rotation.y;

        // walking and running speeds

        const speed = (
            keys.ShiftLeft || keys.ShiftRight
                ? 3.8
                : 2.2
        ) * dt;

        const mx = (
            dx * Math.cos(yaw) +
            dz * Math.sin(yaw)
        ) * speed;

        const mz = (
            -dx * Math.sin(yaw) +
            dz * Math.cos(yaw)
        ) * speed;

        const nx = camera.position.x + mx;
        const nz = camera.position.z + mz;

        if (canMove(nx, camera.position.z)) {
            camera.position.x = nx;
        }

        if (canMove(camera.position.x, nz)) {
            camera.position.z = nz;
        }

        // Interaction prompt

        const selected = target();

        prompt.style.display = selected
            ? 'block'
            : 'none';

        if (selected) {
            const type = selected.userData.type;

            if (type === 'voidOrb') {
                prompt.textContent =
                    '[ E ] TOUCH THE LIGHT';
            } else if (type === 'finalDoor') {
                prompt.textContent =
                    '[ E ] OPEN THE FINAL DOOR';
            } else if (type === 'door') {
                prompt.textContent =
                    '[ E ] OPEN THE DOOR';
            } else {
                prompt.textContent =
                    `[ E ] EXAMINE ${selected.userData.title}`;
            }
        }

        // Enter the void

        if (
            phase === 'bedroom' &&
            camera.position.z < -11.55
        ) {
            transitionToVoid();
        }

        // Reveal final door

        if (
            phase === 'void' &&
            !voidOrbTouched &&
            Math.hypot(
                camera.position.x - voidOrb.position.x,
                camera.position.z - voidOrb.position.z
            ) < 1.8
        ) {
            revealVoidDoor();
        }

    } else {
        prompt.style.display = 'none';
    }

    renderer.render(scene, camera);
}

animate();

// Window resizing

window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});