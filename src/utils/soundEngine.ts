/**
 * محرك المؤثرات الصوتية البرمجي باستخدام Web Audio API
 * يولّد جميع الأصوات محلياً في المتصفح دون الحاجة لأي ملفات أو روابط خارجية
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  /** تهيئة أو استئناف AudioContext بعد أول تفاعل للمستخدم احتراماً لسياسة المتصفح */
  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') {
      return null;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // تجاهل الخطأ إذا لم يحدث تفاعل مستخدم بعد
      });
    }

    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /** دالة مساعدة لعزف نغمة واحدة بغلاف صوتي ناعم */
  private playTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType = 'sine',
    peakGain = 0.14
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  /** صوت نقر خفيف ومريح للأزرار والخريطة */
  public playClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    this.playTone(ctx, 640, now, 0.065, 'triangle', 0.09);
    this.playTone(ctx, 880, now + 0.02, 0.05, 'sine', 0.05);
  }

  /** صوت خطوة خفيفة عند تحرك المغامر على الخريطة أو المرحلة */
  public playStep(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    this.playTone(ctx, 420, now, 0.08, 'sine', 0.08);
    this.playTone(ctx, 520, now + 0.06, 0.09, 'triangle', 0.07);
  }

  /** نغمة مبهجة صاعدة عند حل سؤال بنجاح */
  public playCorrect(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // تآلف دو الكبير الصاعد (C5 - E5 - G5 - C6)
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(ctx, freq, now + idx * 0.07, 0.22, 'triangle', 0.12);
    });
  }

  /** صوت تنبيه هادئ ومنخفض عند الخطأ دون إزعاج أو إحباط */
  public playWrong(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    this.playTone(ctx, 260, now, 0.18, 'sine', 0.11);
    this.playTone(ctx, 210, now + 0.14, 0.24, 'sine', 0.1);
  }

  /** نغمة انتصار لطيفة عند إتمام محطة وفتح التالية */
  public playStageClear(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const melody = [
      { freq: 523.25, delay: 0, dur: 0.16 },
      { freq: 659.25, delay: 0.11, dur: 0.16 },
      { freq: 783.99, delay: 0.22, dur: 0.18 },
      { freq: 1046.5, delay: 0.36, dur: 0.42 },
    ];
    melody.forEach((note) => {
      this.playTone(
        ctx,
        note.freq,
        now + note.delay,
        note.dur,
        'triangle',
        0.13
      );
      this.playTone(
        ctx,
        note.freq * 0.5,
        now + note.delay,
        note.dur,
        'sine',
        0.05
      );
    });
  }

  /** نغمة احتفالية مميزة عند إنهاء الرحلة وفتح صندوق الكنز الذهبي */
  public playTreasureFanfare(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const sequence = [
      { freq: 523.25, delay: 0.0, dur: 0.15 },
      { freq: 659.25, delay: 0.12, dur: 0.15 },
      { freq: 783.99, delay: 0.24, dur: 0.15 },
      { freq: 1046.5, delay: 0.36, dur: 0.22 },
      { freq: 880.0, delay: 0.56, dur: 0.16 },
      { freq: 1046.5, delay: 0.72, dur: 0.55 },
    ];

    sequence.forEach((note) => {
      this.playTone(
        ctx,
        note.freq,
        now + note.delay,
        note.dur,
        'triangle',
        0.14
      );
    });

    // تآلف ختامي دافئ
    this.playTone(ctx, 523.25, now + 0.72, 0.58, 'sine', 0.08);
    this.playTone(ctx, 659.25, now + 0.72, 0.58, 'sine', 0.08);
    this.playTone(ctx, 783.99, now + 0.72, 0.58, 'sine', 0.08);
  }
}

export const soundEngine = new SoundEngine();
