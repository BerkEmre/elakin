import { requireOptionalNativeModule } from 'expo-modules-core';
import type {
  ExpoSpeechRecognitionErrorCode,
  ExpoSpeechRecognitionResultEvent,
} from 'expo-speech-recognition';
import type { ExpoSpeechRecognitionModuleType } from 'expo-speech-recognition/build/ExpoSpeechRecognitionModule.types';

let cachedModule: ExpoSpeechRecognitionModuleType | null | undefined;

/**
 * Standart Expo Go ortamında `ExpoSpeechRecognition` native modülü bulunmadığı için
 * önce `requireOptionalNativeModule` ile sessizce varlığını kontrol eder,
 * yalnızca native modül mevcutsa `expo-speech-recognition` paketini yükler.
 */
function getSpeechRecognitionModule(): ExpoSpeechRecognitionModuleType | null {
  if (cachedModule !== undefined) {
    return cachedModule;
  }

  const nativeMod = requireOptionalNativeModule<ExpoSpeechRecognitionModuleType>(
    'ExpoSpeechRecognition'
  );
  if (!nativeMod) {
    cachedModule = null;
    return null;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pkg = require('expo-speech-recognition') as {
      ExpoSpeechRecognitionModule?: ExpoSpeechRecognitionModuleType;
    };
    cachedModule = pkg.ExpoSpeechRecognitionModule ?? nativeMod;
  } catch {
    cachedModule = nativeMod;
  }

  return cachedModule;
}

/** Türkçe karakterleri koruyarak metni büyük harfe çevirir ve noktalama/boşlukları temizler */
export function normalizeTurkishText(text: string): string {
  return text
    .trim()
    .toLocaleUpperCase('tr-TR')
    .replace(/[^A-ZÇĞİÖŞÜ0-9]/g, '');
}

/**
 * Konuşma metnindeki her kelimeyi ayrı ayrı normalize edilmiş adaylar olarak çıkarır.
 * Hem tüm cümle birleşimini hem de tekil kelimeleri içerir.
 */
function extractNormalizedCandidates(transcript: string): string[] {
  const candidates = new Set<string>();
  const fullNormalized = normalizeTurkishText(transcript);
  if (fullNormalized.length > 0) {
    candidates.add(fullNormalized);
  }

  const rawWords = transcript.trim().split(/\s+/);
  for (const word of rawWords) {
    const normalizedWord = normalizeTurkishText(word);
    if (normalizedWord.length > 0) {
      candidates.add(normalizedWord);
    }
  }

  return Array.from(candidates);
}

/** İki dize arasındaki Levenshtein (düzenleme) mesafesini hesaplar */
export function levenshteinDistance(a: string, b: string): number {
  const lenA = a.length;
  const lenB = b.length;

  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  const prevRow = new Array<number>(lenB + 1);
  const currRow = new Array<number>(lenB + 1);

  for (let j = 0; j <= lenB; j += 1) {
    prevRow[j] = j;
  }

  for (let i = 1; i <= lenA; i += 1) {
    currRow[0] = i;
    const charA = a[i - 1];

    for (let j = 1; j <= lenB; j += 1) {
      const charB = b[j - 1];
      const cost = charA === charB ? 0 : 1;

      const deletion = (prevRow[j] ?? 0) + 1;
      const insertion = (currRow[j - 1] ?? 0) + 1;
      const substitution = (prevRow[j - 1] ?? 0) + cost;

      currRow[j] = Math.min(deletion, insertion, substitution);
    }

    for (let j = 0; j <= lenB; j += 1) {
      prevRow[j] = currRow[j] ?? 0;
    }
  }

  return prevRow[lenB] ?? Math.max(lenA, lenB);
}

/** Çocuk telaffuzunda ve STT çıktılarında sık karışan fonetik harf grupları */
const PHONETIC_EQUIVALENCE_GROUPS: readonly string[][] = [
  ['M', 'N'],
  ['B', 'P'],
  ['D', 'T'],
  ['G', 'K', 'Ğ'],
  ['S', 'Z', 'Ş'],
  ['C', 'Ç', 'J'],
  ['F', 'V'],
  ['L', 'R', 'V'],
  ['I', 'İ'],
  ['O', 'Ö'],
  ['U', 'Ü'],
];

function arePhoneticallyClose(charA: string, charB: string): boolean {
  if (charA === charB) return true;
  return PHONETIC_EQUIVALENCE_GROUPS.some(
    (group) => group.includes(charA) && group.includes(charB)
  );
}

/**
 * Çocuk telaffuzuna duyarlı eşleştirme:
 * - STT motorunun döndürdüğü tüm alternatif tahminleri (`spokenResults`) kontrol eder.
 * - Türkçe karakterleri (`İ/i`, `I/ı`, `Ş/ş`, `Ğ/ğ`, `Ü/ü`, `Ö/ö`, `Ç/ç`) `toLocaleUpperCase('tr-TR')` ile normalize eder.
 * - Tam eşleşmede `true` döner.
 * - 3+ harfli kelimelerde Levenshtein mesafesi <= 1 sapmayı tolere eder.
 * - 2 harfli tek hecelerde ("EL" -> "ELİ", "EV" gibi) ilk harf + fonetik yakınlık kontrolü uygular.
 */
export function validatePronunciation(
  spokenResults: string[],
  targetText: string
): boolean {
  const normalizedTarget = normalizeTurkishText(targetText);
  if (!normalizedTarget || spokenResults.length === 0) {
    return false;
  }

  for (const rawResult of spokenResults) {
    const candidates = extractNormalizedCandidates(rawResult);

    for (const candidate of candidates) {
      // 1. Tam eşleşme
      if (candidate === normalizedTarget) {
        return true;
      }

      // 2. Tek heceli 2 harfli kelimeler ("EL", "AL", "AK" vb.)
      if (normalizedTarget.length === 2) {
        // Örn: "EL" -> "ELİ" veya "ELL" (sonuna kısa ünlü/ünsüz uzaması)
        if (
          candidate.length === 3 &&
          candidate.startsWith(normalizedTarget)
        ) {
          return true;
        }

        // İlk harf aynı + ikinci harf fonetik olarak yakın (örn. "EL" -> "EV")
        if (
          candidate.length === 2 &&
          candidate[0] === normalizedTarget[0] &&
          candidate[1] !== undefined &&
          normalizedTarget[1] !== undefined &&
          arePhoneticallyClose(candidate[1], normalizedTarget[1])
        ) {
          return true;
        }

        continue;
      }

      // 3. 3 ve üzeri harfli kelimelerde 1 harflik küçük telaffuz sapmasını tolere et
      if (normalizedTarget.length >= 3) {
        if (levenshteinDistance(candidate, normalizedTarget) <= 1) {
          return true;
        }
      }
    }
  }

  return false;
}

/**
 * Tek heceler ve kısa kelimeler için STT motorunun tanıma doğruluğunu artıran
 * `contextualStrings` listesini oluşturur.
 */
export function buildContextualStrings(
  targetText: string,
  extraHints: string[] = []
): string[] {
  const trimmed = targetText.trim();
  if (!trimmed) return extraHints;

  const upper = trimmed.toLocaleUpperCase('tr-TR');
  const lower = trimmed.toLocaleLowerCase('tr-TR');
  const title =
    upper.charAt(0) + lower.slice(1);

  const unique = new Set<string>([
    trimmed,
    upper,
    lower,
    title,
    ...extraHints.map((h) => h.trim()).filter(Boolean),
  ]);

  return Array.from(unique);
}

export interface SpeechRecognitionResultPayload {
  transcripts: string[];
  isFinal: boolean;
  isMatch: boolean;
}

export interface SpeechRecognitionErrorPayload {
  code: ExpoSpeechRecognitionErrorCode | 'unavailable' | 'permission-denied';
  message: string;
}

export interface StartListeningParams {
  /** Ekranda çocuğun okuması beklenen hedef kelime/hece */
  targetText: string;
  /** İsteğe bağlı ek bağlamsal ipuçları */
  contextualHints?: string[];
  /** Her kısmi veya kesin sonuçta çağrılır */
  onResult: (payload: SpeechRecognitionResultPayload) => void;
  /** Hata durumunda çağrılır */
  onError?: (error: SpeechRecognitionErrorPayload) => void;
  /** Dinleme oturumu sonlandığında çağrılır */
  onEnd?: () => void;
}

interface EventSubscription {
  remove: () => void;
}

/**
 * Cihaz içi Türkçe (`tr-TR`) konuşma tanıma ve telaffuz doğrulama servisi.
 */
export class SpeechRecognitionService {
  private subscriptions: EventSubscription[] = [];
  private listening = false;

  public isListening(): boolean {
    return this.listening;
  }

  /** Mikrofon ve konuşma tanıma izni ister */
  public async requestPermission(): Promise<boolean> {
    const mod = getSpeechRecognitionModule();
    if (!mod) return false;

    try {
      const response = await mod.requestPermissionsAsync();
      return response.granted;
    } catch {
      return false;
    }
  }

  /** Cihazda konuşma tanıma desteğinin mevcut olup olmadığını güvenli şekilde kontrol eder */
  public isAvailable(): boolean {
    const mod = getSpeechRecognitionModule();
    if (!mod) return false;

    try {
      return mod.isRecognitionAvailable();
    } catch {
      return false;
    }
  }

  /**
   * `tr-TR` dilinde cihaz içi konuşma tanımayı başlatır.
   * Kısa heceler için `contextualStrings` ile motoru yönlendirir.
   */
  public async startListening({
    targetText,
    contextualHints = [],
    onResult,
    onError,
    onEnd,
  }: StartListeningParams): Promise<boolean> {
    this.cleanupSubscriptions();

    const mod = getSpeechRecognitionModule();
    if (!mod || !this.isAvailable()) {
      onError?.({
        code: 'unavailable',
        message:
          'Bu cihazda veya Expo Go ortamında yerel konuşma tanıma modülü kullanılamıyor.',
      });
      return false;
    }

    const granted = await this.requestPermission();
    if (!granted) {
      onError?.({
        code: 'permission-denied',
        message: 'Mikrofon veya konuşma tanıma izni verilmedi.',
      });
      return false;
    }

    const resultSub = mod.addListener(
      'result',
      (event: ExpoSpeechRecognitionResultEvent) => {
        const transcripts = event.results
          .map((item) => item.transcript)
          .filter((text) => text.trim().length > 0);

        const isMatch = validatePronunciation(transcripts, targetText);
        onResult({
          transcripts,
          isFinal: event.isFinal,
          isMatch,
        });
      }
    );

    const errorSub = mod.addListener('error', (event) => {
      this.listening = false;
      onError?.({
        code: event.error,
        message: event.message,
      });
    });

    const endSub = mod.addListener('end', () => {
      this.listening = false;
      this.cleanupSubscriptions();
      onEnd?.();
    });

    this.subscriptions = [resultSub, errorSub, endSub];
    this.listening = true;

    try {
      mod.start({
        lang: 'tr-TR',
        interimResults: true,
        maxAlternatives: 5,
        continuous: false,
        contextualStrings: buildContextualStrings(targetText, contextualHints),
        iosTaskHint: 'dictation',
      });
      return true;
    } catch (error) {
      this.listening = false;
      this.cleanupSubscriptions();
      onError?.({
        code: 'unknown',
        message:
          error instanceof Error
            ? error.message
            : 'Konuşma tanıma başlatılamadı.',
      });
      return false;
    }
  }

  /** Konuşma tanımayı nazikçe durdurur (sonucu işlemeye devam eder) */
  public stopListening(): void {
    this.listening = false;
    const mod = getSpeechRecognitionModule();
    if (!mod) return;

    try {
      mod.stop();
    } catch {
      // Aktif oturum yoksa yoksay
    }
  }

  /** Konuşma tanımayı anında iptal eder ve dinleyicileri temizler */
  public abortListening(): void {
    this.listening = false;
    this.cleanupSubscriptions();
    const mod = getSpeechRecognitionModule();
    if (!mod) return;

    try {
      mod.abort();
    } catch {
      // Aktif oturum yoksa yoksay
    }
  }

  private cleanupSubscriptions(): void {
    for (const sub of this.subscriptions) {
      try {
        sub.remove();
      } catch {
        // Zaten kaldırılmış abonelikleri yoksay
      }
    }
    this.subscriptions = [];
  }
}

/** Uygulama genelinde paylaşılan tekil konuşma tanıma servisi */
export const speechRecognitionService = new SpeechRecognitionService();
