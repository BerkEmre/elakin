import {
  createAudioPlayer,
  setAudioModeAsync,
  setIsAudioActiveAsync,
  type AudioPlayer,
  type AudioSource,
} from 'expo-audio';
import * as Speech from 'expo-speech';

/** Türkçedeki 29 harfin fonetik anahtar listesi */
export const TURKISH_PHONETIC_KEYS = [
  'a',
  'b',
  'c',
  'ç',
  'd',
  'e',
  'f',
  'g',
  'ğ',
  'h',
  'ı',
  'i',
  'j',
  'k',
  'l',
  'm',
  'n',
  'o',
  'ö',
  'p',
  'r',
  's',
  'ş',
  't',
  'u',
  'ü',
  'v',
  'y',
  'z',
] as const;

export type TurkishPhoneticKey = (typeof TURKISH_PHONETIC_KEYS)[number];

export type PhoneticAssetMap = Partial<Record<TurkishPhoneticKey, AudioSource>>;

/**
 * 29 Türkçe harf için önceden üretilmiş doğal fonetik ses dosyaları.
 * Metro bundler uyumluluğu için dosya adları ASCII karakterlerden oluşur.
 */
export const DEFAULT_PHONETIC_ASSETS: PhoneticAssetMap = {
  a: require('../../assets/phonetics/a.m4a'),
  b: require('../../assets/phonetics/b.m4a'),
  c: require('../../assets/phonetics/c.m4a'),
  ç: require('../../assets/phonetics/ch.m4a'),
  d: require('../../assets/phonetics/d.m4a'),
  e: require('../../assets/phonetics/e.m4a'),
  f: require('../../assets/phonetics/f.m4a'),
  g: require('../../assets/phonetics/g.m4a'),
  ğ: require('../../assets/phonetics/gh.m4a'),
  h: require('../../assets/phonetics/h.m4a'),
  ı: require('../../assets/phonetics/ih.m4a'),
  i: require('../../assets/phonetics/i.m4a'),
  j: require('../../assets/phonetics/j.m4a'),
  k: require('../../assets/phonetics/k.m4a'),
  l: require('../../assets/phonetics/l.m4a'),
  m: require('../../assets/phonetics/m.m4a'),
  n: require('../../assets/phonetics/n.m4a'),
  o: require('../../assets/phonetics/o.m4a'),
  ö: require('../../assets/phonetics/oe.m4a'),
  p: require('../../assets/phonetics/p.m4a'),
  r: require('../../assets/phonetics/r.m4a'),
  s: require('../../assets/phonetics/s.m4a'),
  ş: require('../../assets/phonetics/sh.m4a'),
  t: require('../../assets/phonetics/t.m4a'),
  u: require('../../assets/phonetics/u.m4a'),
  ü: require('../../assets/phonetics/ue.m4a'),
  v: require('../../assets/phonetics/v.m4a'),
  y: require('../../assets/phonetics/y.m4a'),
  z: require('../../assets/phonetics/z.m4a'),
};

/** Tekil harf seslendirmesi için konuşma sentezi (TTS) fallback metni */
const SPEECH_FALLBACK_TEXT: Record<TurkishPhoneticKey, string> = {
  a: 'a',
  b: 'be',
  c: 'ce',
  ç: 'çe',
  d: 'de',
  e: 'e',
  f: 'fe',
  g: 'ge',
  ğ: 'yumuşak ge',
  h: 'he',
  ı: 'ı',
  i: 'i',
  j: 'je',
  k: 'ke',
  l: 'le',
  m: 'me',
  n: 'ne',
  o: 'o',
  ö: 'ö',
  p: 'pe',
  r: 're',
  s: 'se',
  ş: 'şe',
  t: 'te',
  u: 'u',
  ü: 'ü',
  v: 've',
  y: 'ye',
  z: 'ze',
};

const SUCCESS_SFX_ASSET: AudioSource = require('../../assets/sfx/success.m4a');

/**
 * Çocukların harflere dokunduğunda gecikmesiz fonetik ses duymasını sağlayan
 * tek kanallı ses motoru (`expo-audio` + `expo-speech` fallback).
 */
export class PhoneticAudioService {
  private sourceCache = new Map<string, AudioSource>();
  private activePlayer: AudioPlayer | null = null;
  private playRequestId = 0;
  private isAudioModeConfigured = false;
  private warnedMissingKeys = new Set<string>();

  /**
   * Ses modunu yapılandırır ve 29 harfin ses kaynaklarını önbelleğe alır.
   */
  public async preloadAll(customAssets?: PhoneticAssetMap): Promise<void> {
    await this.ensureAudioMode();

    const mergedAssets: PhoneticAssetMap = {
      ...DEFAULT_PHONETIC_ASSETS,
      ...customAssets,
    };

    for (const key of TURKISH_PHONETIC_KEYS) {
      const source = mergedAssets[key];
      if (source) {
        this.sourceCache.set(key, source);
      }
    }
  }

  /**
   * Verilen fonetik anahtarı tek kanallı oynatıcı üzerinden çalar.
   * Önceki ses çalıyorsa anında durdurur, böylece hızlı dokunuşlarda sesler üst üste binmez.
   */
  public async playPhonetic(key: string): Promise<void> {
    const normalizedKey = this.normalizeKey(key);
    if (!normalizedKey) return;

    const currentRequestId = ++this.playRequestId;

    await this.stopCurrentPlayback();
    await this.ensureAudioMode();

    if (currentRequestId !== this.playRequestId) {
      return;
    }

    if (this.sourceCache.size === 0) {
      await this.preloadAll();
    }

    const source = this.sourceCache.get(normalizedKey);
    if (source) {
      try {
        const player = createAudioPlayer(source);
        if (currentRequestId !== this.playRequestId) {
          player.remove();
          return;
        }

        this.activePlayer = player;
        player.play();
        return;
      } catch (error) {
        console.warn(
          `[PhoneticAudioService] "${normalizedKey}" ses dosyası çalınamadı, fallback'e geçiliyor:`,
          error
        );
      }
    }

    if (!this.warnedMissingKeys.has(normalizedKey)) {
      this.warnedMissingKeys.add(normalizedKey);
      console.warn(
        `[PhoneticAudioService] "${normalizedKey}" için ses kaynağı bulunamadı, expo-speech fallback çalınıyor.`
      );
    }

    const fallbackText =
      SPEECH_FALLBACK_TEXT[normalizedKey as TurkishPhoneticKey] ??
      normalizedKey;

    Speech.speak(fallbackText, {
      language: 'tr-TR',
      rate: 0.85,
      pitch: 1.05,
    });
  }

  /**
   * Bölüm başarıyla geçildiğinde neşeli başarı zili sesini çalar.
   */
  public async playSuccessSound(): Promise<void> {
    const currentRequestId = ++this.playRequestId;

    await this.stopCurrentPlayback();
    await this.ensureAudioMode();

    if (currentRequestId !== this.playRequestId) {
      return;
    }

    try {
      const player = createAudioPlayer(SUCCESS_SFX_ASSET);
      if (currentRequestId !== this.playRequestId) {
        player.remove();
        return;
      }

      this.activePlayer = player;
      player.play();
    } catch (error) {
      console.warn('[PhoneticAudioService] Başarı sesi çalınamadı:', error);
    }
  }

  /**
   * Çalan tüm fonetik sesleri ve konuşma sentezini anında durdurur.
   * Mikrofon açılmadan hemen önce yankı ve ses çakışmasını önlemek için çağrılmalıdır.
   */
  public async stopAllAudio(): Promise<void> {
    this.playRequestId += 1;
    await this.stopCurrentPlayback();
  }

  /**
   * Oynatıcıyı ve önbelleği bellekten temizler.
   */
  public async unloadAll(): Promise<void> {
    await this.stopAllAudio();
    this.sourceCache.clear();
  }

  private async ensureAudioMode(): Promise<void> {
    if (this.isAudioModeConfigured) return;

    try {
      await setIsAudioActiveAsync(true);
      await setAudioModeAsync({
        playsInSilentMode: true,
        allowsRecording: false,
      });
      this.isAudioModeConfigured = true;
    } catch (error) {
      console.warn(
        '[PhoneticAudioService] setAudioModeAsync yapılandırılamadı:',
        error
      );
    }
  }

  private async stopCurrentPlayback(): Promise<void> {
    try {
      await Speech.stop();
    } catch {
      // Aktif speech yoksa yoksay
    }

    const playerToStop = this.activePlayer;
    this.activePlayer = null;

    if (!playerToStop) return;

    try {
      if (playerToStop.playing) {
        playerToStop.pause();
      }
      playerToStop.remove();
    } catch {
      // Oynatıcı zaten durdurulmuş veya kaldırılmış olabilir
    }
  }

  private normalizeKey(key: string): string {
    return key.trim().toLocaleLowerCase('tr-TR');
  }
}

/** Uygulama genelinde paylaşılan tekil fonetik ses motoru örneği */
export const phoneticAudioService = new PhoneticAudioService();

/** Mikrofon açılmadan hemen önce çağrılmak üzere dışa aktarılan durdurma yardımcısı */
export const stopAllAudio = (): Promise<void> =>
  phoneticAudioService.stopAllAudio();

/** Bölüm geçildiğinde neşeli başarı zilini çalar */
export const playSuccessSound = (): Promise<void> =>
  phoneticAudioService.playSuccessSound();
