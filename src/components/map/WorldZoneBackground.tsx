import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
} from 'react-native-svg';

export interface WorldZoneBackgroundProps {
  worldId: string;
  width: number;
  height: number;
}

const GRADIENT_STOPS: Record<string, Array<{ offset: string; color: string }>> = {
  world_1: [
    { offset: '0%', color: '#BAE6FD' },
    { offset: '14%', color: '#A7F3D0' },
    { offset: '86%', color: '#4ADE80' },
    { offset: '100%', color: '#38BDF8' },
  ],
  world_2: [
    { offset: '0%', color: '#38BDF8' },
    { offset: '12%', color: '#7DD3FC' },
    { offset: '45%', color: '#0EA5E9' },
    { offset: '88%', color: '#0369A1' },
    { offset: '100%', color: '#818CF8' },
  ],
  world_3: [
    { offset: '0%', color: '#818CF8' },
    { offset: '12%', color: '#E0E7FF' },
    { offset: '50%', color: '#DDD6FE' },
    { offset: '88%', color: '#C4B5FD' },
    { offset: '100%', color: '#4338CA' },
  ],
  world_4: [
    { offset: '0%', color: '#4338CA' },
    { offset: '12%', color: '#0F172A' },
    { offset: '55%', color: '#1E1B4B' },
    { offset: '88%', color: '#312E81' },
    { offset: '100%', color: '#9A3412' },
  ],
  world_5: [
    { offset: '0%', color: '#9A3412' },
    { offset: '12%', color: '#FFEDD5' },
    { offset: '50%', color: '#FDBA74' },
    { offset: '100%', color: '#EA580C' },
  ],
};

/**
 * Her dünya bölgesi için emoji kullanmadan katmanlı SVG illüstrasyonlu
 * hikaye kitabı arka planı çizer.
 */
export const WorldZoneBackground: React.FC<WorldZoneBackgroundProps> = ({
  worldId,
  width,
  height,
}) => {
  const stepCount = Math.max(4, Math.floor(height / 420));
  const steps = Array.from({ length: stepCount }, (_, i) => i);
  const gradId = `bg_${worldId}`;
  const stops = GRADIENT_STOPS[worldId] ?? GRADIENT_STOPS.world_5!;

  return (
    <Svg width={width} height={height} style={{ position: 'absolute', top: 0, left: 0 }}>
      <Defs>
        <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          {stops.map((stop) => (
            <Stop
              key={stop.offset}
              offset={stop.offset}
              stopColor={stop.color}
            />
          ))}
        </LinearGradient>
      </Defs>

      {/* Ana Atmosfer Gradyanı */}
      <Rect x={0} y={0} width={width} height={height} fill={`url(#${gradId})`} />

      {/* 1. DÜNYA: ORMAN YOLU */}
      {worldId === 'world_1' && (
        <G>
          {/* Uzak Tepeler */}
          <Path
            d={`M0,180 Q${width * 0.25},110 ${width * 0.55},165 T${width},145 L${width},360 L0,360 Z`}
            fill="#86EFAC"
            opacity={0.7}
          />
          <Path
            d={`M0,230 Q${width * 0.35},175 ${width * 0.7},220 T${width},200 L${width},420 L0,420 Z`}
            fill="#4ADE80"
            opacity={0.55}
          />
          {/* Güneş ve Bulutlar */}
          <Circle cx={width - 54} cy={62} r={28} fill="#FDE047" opacity={0.9} />
          <Circle cx={width - 54} cy={62} r={38} fill="#FEF08A" opacity={0.35} />
          <G opacity={0.9}>
            <Circle cx={64} cy={64} r={18} fill="#FFFFFF" />
            <Circle cx={84} cy={58} r={22} fill="#FFFFFF" />
            <Circle cx={104} cy={66} r={16} fill="#FFFFFF" />
          </G>

          {steps.map((idx) => {
            const y = 210 + idx * 410;
            const isLeft = idx % 2 === 0;
            const treeX = isLeft ? 48 : width - 64;
            const hillX = isLeft ? width - 70 : 70;

            return (
              <G key={`w1_art_${idx}`}>
                {/* Çimen Tümseği */}
                <Ellipse
                  cx={hillX}
                  cy={y + 160}
                  rx={62}
                  ry={24}
                  fill="#22C55E"
                  opacity={0.45}
                />
                {/* Katmanlı Çam Ağacı */}
                <Rect
                  x={treeX - 7}
                  y={y + 34}
                  width={14}
                  height={28}
                  rx={4}
                  fill="#78350F"
                />
                <Polygon
                  points={`${treeX},${y - 26} ${treeX - 34},${y + 22} ${treeX + 34},${y + 22}`}
                  fill="#15803D"
                />
                <Polygon
                  points={`${treeX},${y - 44} ${treeX - 26},${y} ${treeX + 26},${y}`}
                  fill="#16A34A"
                />
                <Polygon
                  points={`${treeX},${y - 58} ${treeX - 18},${y - 20} ${treeX + 18},${y - 20}`}
                  fill="#22C55E"
                />
                {/* Uçan Kuş Silüetleri */}
                <Path
                  d={`M${hillX - 18},${y + 40} Q${hillX - 10},${y + 30} ${hillX - 2},${y + 40} Q${hillX + 6},${y + 30} ${hillX + 14},${y + 40}`}
                  stroke="#1E293B"
                  strokeWidth={2.5}
                  fill="none"
                  strokeLinecap="round"
                  opacity={0.45}
                />
                {/* Sevimli Tavşan Silüeti */}
                <G transform={`translate(${hillX - 10}, ${y + 132})`} opacity={0.85}>
                  <Ellipse cx={10} cy={18} rx={10} ry={11} fill="#FFFBEB" />
                  <Circle cx={10} cy={6} r={7} fill="#FFFBEB" />
                  <Ellipse cx={6} cy={-4} rx={2.5} ry={7} fill="#FFFBEB" />
                  <Ellipse cx={14} cy={-4} rx={2.5} ry={7} fill="#FFFBEB" />
                  <Circle cx={12} cy={5} r={1.2} fill="#334155" />
                </G>
              </G>
            );
          })}
        </G>
      )}

      {/* 2. DÜNYA: DENİZ ALTI */}
      {worldId === 'world_2' && (
        <G>
          {/* Su Yüzeyinden Süzülen Işık Huzmeleri */}
          <Polygon
            points={`${width * 0.15},0 ${width * 0.35},0 ${width * 0.55},${height * 0.35} ${width * 0.2},${height * 0.35}`}
            fill="#FFFFFF"
            opacity={0.12}
          />
          <Polygon
            points={`${width * 0.6},0 ${width * 0.8},0 ${width * 0.95},${height * 0.35} ${width * 0.65},${height * 0.35}`}
            fill="#FFFFFF"
            opacity={0.1}
          />
          {/* Dalga Şeridi */}
          <Path
            d={`M0,120 Q${width * 0.25},95 ${width * 0.5},120 T${width},120 L${width},0 L0,0 Z`}
            fill="#BAE6FD"
            opacity={0.2}
          />

          {steps.map((idx) => {
            const y = 200 + idx * 410;
            const isLeft = idx % 2 === 0;
            const whaleX = isLeft ? 54 : width - 94;
            const coralX = isLeft ? width - 58 : 58;

            return (
              <G key={`w2_art_${idx}`}>
                {/* Hava Baloncukları */}
                <Circle
                  cx={whaleX + 20}
                  cy={y - 36}
                  r={6}
                  fill="#E0F2FE"
                  opacity={0.65}
                />
                <Circle
                  cx={whaleX + 32}
                  cy={y - 54}
                  r={9}
                  fill="#E0F2FE"
                  opacity={0.5}
                />
                {/* Vektör Balina / Yunus Silüeti */}
                <G transform={`translate(${whaleX - 24}, ${y})`} opacity={0.85}>
                  <Ellipse cx={26} cy={18} rx={28} ry={16} fill="#38BDF8" />
                  <Polygon points="50,18 66,6 64,28" fill="#0284C7" />
                  <Circle cx={14} cy={14} r={2.5} fill="#0F172A" />
                </G>
                {/* Yosunlar & Deniz Tabanı Kumu */}
                <Ellipse
                  cx={coralX}
                  cy={y + 175}
                  rx={54}
                  ry={16}
                  fill="#FDE68A"
                  opacity={0.55}
                />
                <Path
                  d={`M${coralX - 14},${y + 170} Q${coralX - 24},${y + 135} ${coralX - 12},${y + 105}`}
                  stroke="#10B981"
                  strokeWidth={6}
                  strokeLinecap="round"
                  fill="none"
                  opacity={0.75}
                />
                <Path
                  d={`M${coralX + 6},${y + 170} Q${coralX + 18},${y + 130} ${coralX + 6},${y + 98}`}
                  stroke="#34D399"
                  strokeWidth={5}
                  strokeLinecap="round"
                  fill="none"
                  opacity={0.75}
                />
              </G>
            );
          })}
        </G>
      )}

      {/* 3. DÜNYA: BULUT KRALLIĞI */}
      {worldId === 'world_3' && (
        <G>
          {/* Pastel Gökkuşağı Kemeri */}
          <Path
            d={`M${width * 0.1},220 A${width * 0.4},${width * 0.35} 0 0,1 ${width * 0.9},220`}
            stroke="#FDA4AF"
            strokeWidth={12}
            fill="none"
            opacity={0.45}
          />
          <Path
            d={`M${width * 0.14},220 A${width * 0.36},${width * 0.31} 0 0,1 ${width * 0.86},220`}
            stroke="#FDE047"
            strokeWidth={12}
            fill="none"
            opacity={0.45}
          />
          <Path
            d={`M${width * 0.18},220 A${width * 0.32},${width * 0.27} 0 0,1 ${width * 0.82},220`}
            stroke="#93C5FD"
            strokeWidth={12}
            fill="none"
            opacity={0.45}
          />

          {steps.map((idx) => {
            const y = 210 + idx * 410;
            const cx = idx % 2 === 0 ? 74 : width - 74;
            return (
              <G key={`w3_art_${idx}`} opacity={0.9}>
                <Circle cx={cx - 22} cy={y} r={22} fill="#FFFFFF" />
                <Circle cx={cx} cy={y - 12} r={28} fill="#FFFFFF" />
                <Circle cx={cx + 24} cy={y} r={22} fill="#FFFFFF" />
                <Rect
                  x={cx - 26}
                  y={y}
                  width={52}
                  height={22}
                  rx={11}
                  fill="#FFFFFF"
                />
              </G>
            );
          })}
        </G>
      )}

      {/* 4. DÜNYA: UZAY İSTASYONU */}
      {worldId === 'world_4' && (
        <G>
          {/* Hilal Ay */}
          <Circle cx={width - 66} cy={72} r={26} fill="#FEF08A" />
          <Circle cx={width - 56} cy={66} r={22} fill="#0F172A" />

          {steps.map((idx) => {
            const y = 190 + idx * 410;
            const px = idx % 2 === 0 ? 64 : width - 64;
            const sx = idx % 2 === 0 ? width - 48 : 48;

            return (
              <G key={`w4_art_${idx}`}>
                {/* Yıldız Tozu Noktaları */}
                <Circle cx={sx} cy={y - 40} r={2.5} fill="#FFFFFF" opacity={0.8} />
                <Circle cx={sx - 24} cy={y + 30} r={1.8} fill="#BAE6FD" opacity={0.7} />
                <Circle cx={sx + 18} cy={y + 95} r={3} fill="#FDE047" opacity={0.75} />
                <Circle cx={width * 0.5} cy={y + 150} r={1.5} fill="#FFFFFF" opacity={0.5} />

                {/* Halkalı Gezegen */}
                <Circle
                  cx={px}
                  cy={y + 40}
                  r={22}
                  fill={idx % 2 === 0 ? '#F59E0B' : '#38BDF8'}
                  opacity={0.9}
                />
                <Ellipse
                  cx={px}
                  cy={y + 40}
                  rx={38}
                  ry={10}
                  stroke="#E0F2FE"
                  strokeWidth={3}
                  fill="none"
                  rotation={-18}
                  origin={`${px}, ${y + 40}`}
                  opacity={0.8}
                />
              </G>
            );
          })}
        </G>
      )}

      {/* 5. DÜNYA: EJDERHA KALESİ */}
      {worldId === 'world_5' && (
        <G>
          {/* Uzak Dağ Silüetleri */}
          <Polygon
            points={`0,260 ${width * 0.25},130 ${width * 0.5},260`}
            fill="#C2410C"
            opacity={0.35}
          />
          <Polygon
            points={`${width * 0.4},260 ${width * 0.72},115 ${width},260`}
            fill="#9A3412"
            opacity={0.35}
          />

          {steps.map((idx) => {
            const y = 210 + idx * 410;
            const tx = idx % 2 === 0 ? 52 : width - 52;
            const mx = idx % 2 === 0 ? width - 56 : 56;

            return (
              <G key={`w5_art_${idx}`}>
                {/* Taş Kale Kulesi */}
                <Rect
                  x={tx - 20}
                  y={y}
                  width={40}
                  height={56}
                  rx={4}
                  fill="#9A3412"
                  opacity={0.75}
                />
                <Polygon
                  points={`${tx},${y - 26} ${tx - 26},${y + 4} ${tx + 26},${y + 4}`}
                  fill="#DC2626"
                  opacity={0.85}
                />
                {/* Altın Parıltı / Meşale Işığı */}
                <Circle cx={mx} cy={y + 120} r={14} fill="#FEF08A" opacity={0.45} />
                <Circle cx={mx} cy={y + 120} r={7} fill="#F59E0B" opacity={0.85} />
              </G>
            );
          })}
        </G>
      )}
    </Svg>
  );
};
