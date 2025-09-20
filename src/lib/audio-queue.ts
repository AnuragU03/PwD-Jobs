class AudioQueue {
  private queue: (() => Promise<void>)[] = [];
  private isPlaying = false;

  async add(playFunction: () => Promise<void>) {
    this.queue.push(playFunction);
    if (!this.isPlaying) {
      this.processQueue();
    }
  }

  private async processQueue() {
    if (this.queue.length === 0) {
      this.isPlaying = false;
      return;
    }

    this.isPlaying = true;
    const playFunction = this.queue.shift()!;
    
    try {
      await playFunction();
    } catch (error) {
      console.error('Audio playback error:', error);
    }
    
    this.processQueue();
  }
}

export const audioQueue = new AudioQueue();