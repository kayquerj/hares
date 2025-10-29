class SoundManager {
  private sounds: Map<string, HTMLAudioElement> = new Map();
  private enabled = true;

  addSound(key: string, path: string) {
    const audio = new Audio(path);
    this.sounds.set(key, audio);
  }

  play(key: string) {
    if (!this.enabled) return;
    const sound = this.sounds.get(key);
    if (sound) {
      sound.currentTime = 0;
      sound.play().catch(() => {
        // Handle autoplay policy
      });
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  isEnabled() {
    return this.enabled;
  }
}

export const soundManager = new SoundManager();
