/**
 * "Elakin: Hece & Kelime Macerası" - Referans Tasarım Renk Paleti
 *
 * Çocuk dostu, yüksek kontrastlı ve tablet ekranlarında
 * okunabilirliği artıran renk sistemi.
 */
export const COLORS = {
  // Ana pedagojik harf renkleri
  /** Sesli (ünlü) harf kırmızısı */
  vowelRed: '#E63946',
  /** Sessiz (ünsüz) harf laciverti */
  consonantNavy: '#1D3557',

  // Ödül & vurgu renkleri
  /** Altın sarısı (yıldızlar, altın bakiyesi, ödül vurguları) */
  goldYellow: '#FFB703',
  /** Sıcak kehribar (altın gölge / ikincil vurgu) */
  goldAmber: '#FB8500',

  // Arka plan & doğa teması (Pastel gökyüzü & orman yeşili)
  /** Pastel gökyüzü arka planı */
  pastelSky: '#CFE9F7',
  /** Açık gökyüzü (kart ve bulut yüzeyleri için) */
  pastelSkyLight: '#EAF6FC',
  /** Orman yeşili (harita zemini, başarı ve ilerleme vurguları) */
  forestGreen: '#2D6A4F',
  /** Canlı çimen yeşili (butonlar ve aktif durumlar) */
  forestGreenLight: '#52B788',

  // Nötr & yüzey renkleri
  white: '#FFFFFF',
  creamSurface: '#FFFDF7',
  textPrimary: '#1D3557',
  textSecondary: '#457B9D',
  textMuted: '#6C757D',
  borderLight: '#DCE8F0',
  disabled: '#CBD5E1',

  // Geri bildirim renkleri
  success: '#2A9D8F',
  error: '#E63946',
  warning: '#FFB703',
} as const;

export type ColorKey = keyof typeof COLORS;
export type ColorValue = (typeof COLORS)[ColorKey];
