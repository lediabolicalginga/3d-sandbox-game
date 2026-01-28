import * as THREE from 'three';

export default class Player {
  constructor(camera) {
    this.camera = camera;
    this.velocity = new THREE.Vector3();
    this.speed = 20;
    this.jumpForce = 15;
    this.gravity = 30;
    this.isGrounded = false;
    this.canJump = true;

    this.keys = {};
    this.pitch = 0;
    this.yaw = 0;
    this.mouseSensitivity = 0.005;

    this.raycaster = new THREE.Raycaster();
    this.blockSize = 1;
    this.playerHeight = 1.7;
    this.playerRadius = 0.4;

    this.setupInputListeners();
  }

  setupInputListeners() {
    window.addEventListener('keydown', (e) => (this.keys[e.key.toLowerCase()] = true));
    window.addEventListener('keyup', (e) => (this.keys[e.key.toLowerCase()] = false));

    document.addEventListener('mousemove', (e) => this.onMouseMove(e), false);
    document.addEventListener('mousedown', () => {
      document.body.requestPointerLock = document.body.requestPointerLock || document.body.mozRequestPointerLock;
      document.body.requestPointerLock();
    });
  }

  onMouseMove(event) {
    if (document.pointerLockElement !== document.body && document.mozPointerLockElement !== document.body) {
      return;
    }

    this.yaw -= event.movementX * this.mouseSensitivity;
    this.pitch -= event.movementY * this.mouseSensitivity;

    // Clamp pitch
    this.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.pitch));

    // Update camera rotation
    this.camera.quaternion.setFromEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));
  }

  update(deltaTime, terrain) {
    this.handleInput(deltaTime, terrain);
    this.applyGravity(deltaTime, terrain);
    this.updatePosition(deltaTime);
  }

  handleInput(deltaTime, terrain) {
    const moveDirection = new THREE.Vector3();
    const cameraDirection = new THREE.Vector3();
    this.camera.getWorldDirection(cameraDirection);

    const forward = new THREE.Vector3(cameraDirection.x, 0, cameraDirection.z).normalize();
    const right = new THREE.Vector3(-forward.z, 0, forward.x).normalize();

    if (this.keys['w']) moveDirection.add(forward);
    if (this.keys['s']) moveDirection.sub(forward);
    if (this.keys['d']) moveDirection.add(right);
    if (this.keys['a']) moveDirection.sub(right);

    if (moveDirection.length() > 0) {
      moveDirection.normalize();
      this.velocity.x = moveDirection.x * this.speed;
      this.velocity.z = moveDirection.z * this.speed;
    } else {
      this.velocity.x *= 0.8;
      this.velocity.z *= 0.8;
    }

    if (this.keys[' '] && this.isGrounded) {
      this.velocity.y = this.jumpForce;
      this.isGrounded = false;
    }
  }

  applyGravity(deltaTime, terrain) {
    this.velocity.y -= this.gravity * deltaTime;

    const groundLevel = terrain.getTerrainHeight(this.camera.position.x, this.camera.position.z);
    if (this.camera.position.y - this.playerHeight <= groundLevel) {
      this.camera.position.y = groundLevel + this.playerHeight;
      this.velocity.y = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }
  }

  updatePosition(deltaTime) {
    this.camera.position.x += this.velocity.x * deltaTime;
    this.camera.position.z += this.velocity.z * deltaTime;
    this.camera.position.y += this.velocity.y * deltaTime;
  }

  placeBlock(terrain, blocks) {
    const direction = new THREE.Vector3();
    this.camera.getWorldDirection(direction);

    const blockPos = this.getTargetBlock(terrain, direction, true);
    if (blockPos) {
      terrain.addBlock(blockPos.x, blockPos.y, blockPos.z, blocks);
    }
  }

  breakBlock(terrain, blocks) {
    const direction = new THREE.Vector3();
    this.camera.getWorldDirection(direction);

    const blockPos = this.getTargetBlock(terrain, direction, false);
    if (blockPos) {
      terrain.removeBlock(blockPos.x, blockPos.y, blockPos.z, blocks);
    }
  }

  getTargetBlock(terrain, direction, isPlacing) {
    const start = this.camera.position.clone();
    const maxDistance = 10;
    const step = 0.1;

    for (let i = 0; i < maxDistance; i += step) {
      const pos = start.clone().addScaledVector(direction, i);
      const block = terrain.getBlockAtPosition(pos.x, pos.y, pos.z);

      if (block) {
        if (isPlacing) {
          // Place block one position back from the hit
          const backPos = start.clone().addScaledVector(direction, i - step);
          return {
            x: Math.round(backPos.x),
            y: Math.round(backPos.y),
            z: Math.round(backPos.z)
          };
        } else {
          return {
            x: Math.round(pos.x),
            y: Math.round(pos.y),
            z: Math.round(pos.z)
          };
        }
      }
    }
    return null;
  }
}
