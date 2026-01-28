import * as THREE from 'three';
import Player from './player.js';
import Terrain from './terrain.js';
import Blocks from './blocks.js';

export default class Game {
  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB);
    this.scene.fog = new THREE.Fog(0x87CEEB, 300, 800);

    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.y = 100;

    this.renderer = new THREE.WebGLRenderer({ 
      antialias: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio > 1 ? 1.5 : 1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    document.body.appendChild(this.renderer.domElement);

    this.player = new Player(this.camera);
    this.blocks = new Blocks();
    this.terrain = new Terrain(this.scene, this.blocks);

    this.clock = new THREE.Clock();
    this.lastTime = 0;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(500, 500, 500);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 1024;
    directionalLight.shadow.mapSize.height = 1024;
    directionalLight.shadow.camera.far = 1500;
    directionalLight.shadow.camera.left = -500;
    directionalLight.shadow.camera.right = 500;
    directionalLight.shadow.camera.top = 500;
    directionalLight.shadow.camera.bottom = -500;
    this.scene.add(directionalLight);
    this.directionalLight = directionalLight;

    this.setupEventListeners();
    this.fps = 0;
    this.frameCount = 0;
    this.fpsTimer = 0;
  }

  setupEventListeners() {
    window.addEventListener('resize', () => this.onWindowResize());
    window.addEventListener('click', (e) => this.onMouseClick(e));
    window.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this.onRightClick(e);
    });
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  onMouseClick(event) {
    if (event.button === 0) {
      this.player.placeBlock(this.terrain, this.blocks);
    }
  }

  onRightClick(event) {
    this.player.breakBlock(this.terrain, this.blocks);
  }

  update(deltaTime) {
    this.player.update(deltaTime, this.terrain);
    this.updateInfo();
  }

  updateInfo() {
    const pos = this.player.camera.position;
    document.getElementById('fps').textContent = this.fps;
    document.getElementById('pos').textContent = `${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}, ${pos.z.toFixed(1)}`;
    document.getElementById('blocks').textContent = this.blocks.blockCount;
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  start() {
    const gameLoop = () => {
      requestAnimationFrame(gameLoop);

      const deltaTime = this.clock.getDelta();
      this.update(deltaTime);
      this.render();

      // FPS calculation
      this.frameCount++;
      this.fpsTimer += deltaTime;
      if (this.fpsTimer >= 1) {
        this.fps = this.frameCount;
        this.frameCount = 0;
        this.fpsTimer = 0;
      }
    };

    gameLoop();
  }
}
