export default class Blocks {
  constructor() {
    this.blockData = new Map(); // Store block existence
    this.blockCount = 0;
  }

  addBlock(x, y, z) {
    const key = `${x},${y},${z}`;
    if (!this.blockData.has(key)) {
      this.blockData.set(key, true);
      this.blockCount++;
    }
  }

  removeBlock(x, y, z) {
    const key = `${x},${y},${z}`;
    if (this.blockData.has(key)) {
      this.blockData.delete(key);
      this.blockCount--;
    }
  }

  hasBlock(x, y, z) {
    const key = `${x},${y},${z}`;
    return this.blockData.has(key);
  }

  getBlockKey(x, y, z) {
    return `${x},${y},${z}`;
  }

  clear() {
    this.blockData.clear();
    this.blockCount = 0;
  }
}
