let scene;
let camera;
let renderer;
let ribbon;

const container = document.querySelector("#container");

function init() {
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  camera.position.z = 2.4;

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  container.appendChild(renderer.domElement);

  createRibbon();

  window.addEventListener("resize", onWindowResize);

  animate();
}

function createRibbon() {
  const geometry = new THREE.PlaneGeometry(8, 3, 160, 40);

  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,

    uniforms: {
      time: {
        value: 0
      }
    },

    vertexShader: `
      uniform float time;

      varying vec2 vUv;
      varying float vWave;

      void main() {
        vUv = uv;

        vec3 pos = position;

        float wave1 = sin(pos.x * 2.0 + time * 1.5);
        float wave2 = sin(pos.x * 4.0 + time * 0.8);
        float wave3 = sin(pos.y * 6.0 + time * 1.2);

        pos.z += wave1 * 0.25;
        pos.z += wave2 * 0.12;
        pos.z += wave3 * 0.08;

        pos.y += sin(pos.x * 1.5 + time) * 0.25;

        vWave = pos.z;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,

    fragmentShader: `
      uniform float time;

      varying vec2 vUv;
      varying float vWave;

      void main() {
        float glow = smoothstep(0.0, 1.0, vUv.y);

        vec3 color = vec3(0.0, 0.35, 1.0);

        float alpha = 0.45;

        alpha *= smoothstep(0.0, 0.15, vUv.y);
        alpha *= smoothstep(1.0, 0.65, vUv.y);

        gl_FragColor = vec4(color * glow * 1.6, alpha);
      }
    `
  });

  ribbon = new THREE.Mesh(geometry, material);

  ribbon.rotation.x = -0.65;
  ribbon.rotation.z = -0.08;
  ribbon.position.y = -0.45;

  scene.add(ribbon);
}

function animate() {
  requestAnimationFrame(animate);

  const time = performance.now() * 0.001;

  if (ribbon) {
    ribbon.material.uniforms.time.value = time;

    ribbon.rotation.z = Math.sin(time * 0.15) * 0.08;
    ribbon.position.y = -0.45 + Math.sin(time * 0.25) * 0.08;
  }

  renderer.render(scene, camera);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
}

if (container) {
  init();
}