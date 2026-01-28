import * as THREE from 'three';

export default class Terrain {
  constructor(scene, blocks) {
    this.scene = scene;
    this.blocks = blocks;
    this.blockSize = 1;
    this.terrainData = new Map();
    this.instancedMeshes = [];

    this.generateTerrain();
  }

  generateTerrain() {
    const width = 50;
    const depth = 50;
    const height = 20;

    // Generate terrain data
    for (let x = 0; x < width; x++) {
      for (let z = 0; z < depth; z++) {
        const perlin = Math.sin(x * 0.1) * Math.cos(z * 0.1) * 5;
        const h = Math.floor(height / 2 + perlin + Math.sin(x * 0.05) * 3);

        for (let y = 0; y < h; y++) {
          this.setBlockData(x - width / 2, y, z - depth / 2, true);
          this.blocks.addBlock(x - width / 2, y, z - depth / 2);
        }
      }
    }

    // Create instanced meshes
    this.createInstancedMeshes();
  }

  createInstancedMeshes() {
    // Remove old meshes
    for (const mesh of this.instancedMeshes) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    this.instancedMeshes = [];

    const colors = [0x8B4513, 0xA0522D, 0x7B3F00, 0x654321];
    const colorMap = new Map();

    // Group blocks by color
    for (const key of this.blocks.blockData.keys()) {
      const [x, y, z] = key.split(',').map(Number);
      const colorIndex = Math.abs(Math.floor(x + z) % colors.length);
      const color = colors[colorIndex];

      if (!colorMap.has(color)) {
        colorMap.set(color, []);
      }
      colorMap.get(color).push({ x, y, z });
    }

    // Create instanced mesh for each color
    for (const [color, positions] of colorMap) {
      if (positions.length === 0) continue;

      const geometry = new THREE.BoxGeometry(this.blockSize, this.blockSize, this.blockSize);
      const material = new THREE.MeshStandardMaterial({ color });
      const count = positions.length;

      const instancedMesh = new THREE.InstancedMesh(geometry, material, count);
      instancedMesh.castShadow = true;
      instancedMesh.receiveShadow = true;

      const matrix = new THREE.Matrix4();
      for (let i = 0; i < positions.length; i++) {
        const { x, y, z } = positions[i];
        matrix.setPosition(x, y, z);
        instancedMesh.setMatrixAt(i, matrix);
      }

      instancedMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(instancedMesh);
      this.instancedMeshes.push(instancedMesh);
    }
  }

  setBlockData(x, y, z, exists) {
    const key = `${x},${y},${z}`;
    if (exists) {
      this.terrainData.set(key, true);
    } else {
      this.terrainData.delete(key);
    }
  }

  getBlockData(x, y, z) {
    return this.terrainData.has(`${x},${y},${z}`);
  }

  getTerrainHeight(x, z) {
    const xi = Math.round(x);
    const zi = Math.round(z);

    for (let y = 255; y >= 0; y--) {
      if (this.getBlockData(xi, y, zi)) {
        return y + 1;
      }
    }
    return 0;
  }

  getBlockAtPosition(x, y, z) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const zi = Math.floor(z);
    return this.getBlockData(xi, yi, zi);
  }

  addBlock(x, y, z, blocks) {
    if (!this.getBlockData(x, y, z)) {
      this.setBlockData(x, y, z, true);
      blocks.addBlock(x, y, z);
      this.createInstancedMeshes();
    }
  }

  removeBlock(x, y, z, blocks) {
    if (this.getBlockData(x, y, z)) {
      this.setBlockData(x, y, z, false);
      blocks.removeBlock(x, y, z);
      this.createInstancedMeshes();
    }
  }
}
