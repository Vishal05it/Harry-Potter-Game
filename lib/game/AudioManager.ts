export class AudioManager {
  private ctx: AudioContext | null = null;
  private musicNodes: AudioNode[] = [];
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private currentLevel = 0;
  private musicInterval: ReturnType<typeof setInterval> | null = null;
  private isMuted = false;
  private bgmAudio: HTMLAudioElement | null = null;

  init() {
    if (this.ctx) return;
    this.ctx = new AudioContext();
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.25;
    this.musicGain.connect(this.ctx.destination);
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.5;
    this.sfxGain.connect(this.ctx.destination);

    // Pre-load the BGM audio element
    this.bgmAudio = new Audio('/audio/bgm.mp4');
    this.bgmAudio.loop = true;
    this.bgmAudio.volume = 0.35;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', gain = 0.3, destination?: AudioNode) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gainNode.gain.setValueAtTime(gain, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gainNode);
    gainNode.connect(destination || this.sfxGain || this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playShoot(character: string) {
    if (!this.ctx || this.isMuted) return;
    const freq = character === 'harry' ? 880 : 660;
    this.playTone(freq, 0.1, 'sawtooth', 0.2);
    this.playTone(freq * 1.5, 0.08, 'sine', 0.15);
  }

  playEnemyHit() {
    if (!this.ctx || this.isMuted) return;
    this.playTone(220, 0.15, 'square', 0.2);
  }

  playEnemyDeath() {
    if (!this.ctx || this.isMuted) return;
    this.playTone(180, 0.3, 'sawtooth', 0.25);
    setTimeout(() => this.playTone(90, 0.2, 'square', 0.2), 100);
  }

  playPlayerHit() {
    if (!this.ctx || this.isMuted) return;
    this.playTone(150, 0.4, 'sawtooth', 0.3);
    setTimeout(() => this.playTone(100, 0.3, 'square', 0.25), 100);
  }

  playBellatrixLaugh() {
    if (!this.ctx || this.isMuted) return;
    const freqs = [523, 659, 784, 1047, 784, 659, 523, 440];
    freqs.forEach((f, i) => {
      setTimeout(() => {
        if (!this.ctx || !this.sfxGain) return;
        this.playTone(f, 0.12, 'sine', 0.3, this.sfxGain);
      }, i * 80);
    });
    setTimeout(() => {
      const laughFreqs = [880, 1046, 880, 698, 880, 1046];
      laughFreqs.forEach((f, i) => {
        setTimeout(() => this.playTone(f * 0.9, 0.1, 'triangle', 0.2), i * 90);
      });
    }, 700);
  }

  playVoldemortLaugh() {
    if (!this.ctx || this.isMuted) return;
    const freqs = [110, 98, 87, 78, 87, 98, 110];
    freqs.forEach((f, i) => {
      setTimeout(() => {
        if (!this.ctx || !this.sfxGain) return;
        this.playTone(f, 0.2, 'sawtooth', 0.35, this.sfxGain);
      }, i * 120);
    });
  }

  playLevelComplete() {
    if (!this.ctx || this.isMuted) return;
    const melody = [523, 659, 784, 1047, 1047, 784, 1047];
    melody.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.25, 'sine', 0.35), i * 180);
    });
  }

  playGameOver() {
    if (!this.ctx || this.isMuted) return;
    const melody = [440, 392, 349, 330, 294, 261];
    melody.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.4, 'sawtooth', 0.3), i * 250);
    });
  }

  playVictory() {
    if (!this.ctx || this.isMuted) return;
    const melody = [523, 659, 784, 1047, 784, 1047, 1319, 1047, 784, 1047, 1319];
    melody.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.2, 'sine', 0.4), i * 150);
    });
  }

  startLevelMusic(_level: number) {
    if (!this.bgmAudio || this.isMuted) return;
    if (this.currentLevel > 0) return; // already playing
    this.currentLevel = _level;
    this.bgmAudio.currentTime = 0;
    this.bgmAudio.play().catch(() => {
      // Autoplay blocked — will retry on next user interaction
    });
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio.currentTime = 0;
    }
    this.currentLevel = 0;
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.musicGain) {
      this.musicGain.gain.value = this.isMuted ? 0 : 0.25;
    }
    if (this.bgmAudio) {
      this.bgmAudio.volume = this.isMuted ? 0 : 0.35;
    }
    return this.isMuted;
  }

  resume() {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
    // Resume BGM if it was blocked by autoplay policy
    if (this.bgmAudio && this.bgmAudio.paused && this.currentLevel > 0 && !this.isMuted) {
      this.bgmAudio.play().catch(() => {});
    }
  }

  destroy() {
    this.stopMusic();
    this.musicNodes = [];
    this.bgmAudio = null;
    this.ctx?.close();
    this.ctx = null;
  }
}
