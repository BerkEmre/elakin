import React from 'react';
import Svg, {
  Circle,
  Ellipse,
  G,
  Path,
  Polygon,
  Rect,
} from 'react-native-svg';

import type { EquippedItems } from '../../types/game';

export const CoinSvgIcon: React.FC<{ size: number }> = ({ size }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36">
    <Circle
      cx={18}
      cy={18}
      r={14}
      fill="#FFB703"
      stroke="#FFFFFF"
      strokeWidth={2.5}
    />
    <Circle
      cx={18}
      cy={18}
      r={9.5}
      fill="#F59E0B"
      stroke="#FEF08A"
      strokeWidth={1.5}
    />
    <Rect x={16} y={12} width={4} height={12} rx={2} fill="#FEF08A" />
  </Svg>
);

interface CharacterPalette {
  body: string;
  head: string;
  belly: string;
  ear: string;
  stroke: string;
  shape: 'pointed' | 'round' | 'tall' | 'owl' | 'panda' | 'lion' | 'frog';
}

const CHARACTER_PALETTES: Record<string, CharacterPalette> = {
  char_fox: { body: '#F97316', head: '#FB923C', belly: '#FFFBEB', ear: '#F97316', stroke: '#FFFFFF', shape: 'pointed' },
  char_owl: { body: '#D97706', head: '#D97706', belly: '#FEF3C7', ear: '#B45309', stroke: '#FFFFFF', shape: 'owl' },
  char_cat: { body: '#F472B6', head: '#F9A8D4', belly: '#FFF1F2', ear: '#F472B6', stroke: '#FFFFFF', shape: 'pointed' },
  char_bunny: { body: '#FFFFFF', head: '#FFFFFF', belly: '#FFE4E6', ear: '#FDA4AF', stroke: '#CBD5E1', shape: 'tall' },
  char_bear: { body: '#92400E', head: '#B45309', belly: '#FDE68A', ear: '#92400E', stroke: '#FFFFFF', shape: 'round' },
  char_frog: { body: '#22C55E', head: '#4ADE80', belly: '#DCFCE7', ear: '#22C55E', stroke: '#FFFFFF', shape: 'frog' },
  char_panda: { body: '#FFFFFF', head: '#FFFFFF', belly: '#E2E8F0', ear: '#1E293B', stroke: '#CBD5E1', shape: 'panda' },
  char_koala: { body: '#94A3B8', head: '#CBD5E1', belly: '#F8FAFC', ear: '#64748B', stroke: '#FFFFFF', shape: 'round' },
  char_penguin: { body: '#1E293B', head: '#334155', belly: '#FFFFFF', ear: '#1E293B', stroke: '#FFFFFF', shape: 'owl' },
  char_lion: { body: '#F59E0B', head: '#FBBF24', belly: '#FEF3C7', ear: '#B45309', stroke: '#FFFFFF', shape: 'lion' },
};

const CharacterBodySvg: React.FC<{ characterId: string }> = ({
  characterId,
}) => {
  const p = CHARACTER_PALETTES[characterId] ?? CHARACTER_PALETTES.char_fox!;

  if (p.shape === 'owl') {
    const isPenguin = characterId === 'char_penguin';
    return (
      <G>
        <Ellipse cx={75} cy={82} rx={30} ry={34} fill={p.body} stroke={p.stroke} strokeWidth={3} />
        {!isPenguin && (
          <>
            <Polygon points="48,58 52,36 64,52" fill={p.ear} />
            <Polygon points="102,58 98,36 86,52" fill={p.ear} />
          </>
        )}
        <Ellipse cx={75} cy={92} rx={18} ry={18} fill={p.belly} />
        <Circle cx={63} cy={62} r={9} fill="#FFFFFF" />
        <Circle cx={87} cy={62} r={9} fill="#FFFFFF" />
        <Circle cx={64} cy={62} r={4.2} fill="#1E293B" />
        <Circle cx={86} cy={62} r={4.2} fill="#1E293B" />
        <Polygon points="70,68 80,68 75,77" fill="#FFB703" />
      </G>
    );
  }

  if (p.shape === 'tall') {
    return (
      <G>
        <Ellipse cx={60} cy={28} rx={7.5} ry={20} fill={p.head} stroke={p.stroke} strokeWidth={2.5} />
        <Ellipse cx={60} cy={30} rx={3.5} ry={13} fill={p.ear} />
        <Ellipse cx={90} cy={28} rx={7.5} ry={20} fill={p.head} stroke={p.stroke} strokeWidth={2.5} />
        <Ellipse cx={90} cy={30} rx={3.5} ry={13} fill={p.ear} />
        <Ellipse cx={75} cy={96} rx={25} ry={24} fill={p.body} stroke={p.stroke} strokeWidth={3} />
        <Ellipse cx={75} cy={100} rx={14} ry={15} fill={p.belly} />
        <Ellipse cx={75} cy={62} rx={28} ry={23} fill={p.head} stroke={p.stroke} strokeWidth={3} />
        <Circle cx={63} cy={58} r={4} fill="#1E293B" />
        <Circle cx={87} cy={58} r={4} fill="#1E293B" />
        <Circle cx={75} cy={68} r={4.5} fill="#FB7185" />
      </G>
    );
  }

  if (p.shape === 'panda') {
    return (
      <G>
        <Circle cx={50} cy={40} r={10} fill={p.ear} stroke="#FFFFFF" strokeWidth={2} />
        <Circle cx={100} cy={40} r={10} fill={p.ear} stroke="#FFFFFF" strokeWidth={2} />
        <Ellipse cx={75} cy={96} rx={26} ry={24} fill={p.body} stroke={p.stroke} strokeWidth={3} />
        <Ellipse cx={75} cy={98} rx={15} ry={14} fill={p.belly} />
        <Ellipse cx={75} cy={62} rx={29} ry={24} fill={p.head} stroke={p.stroke} strokeWidth={3} />
        <Ellipse cx={62} cy={59} rx={8} ry={6.5} fill="#1E293B" rotation={-18} origin="62, 59" />
        <Ellipse cx={88} cy={59} rx={8} ry={6.5} fill="#1E293B" rotation={18} origin="88, 59" />
        <Circle cx={63} cy={58} r={2.8} fill="#FFFFFF" />
        <Circle cx={87} cy={58} r={2.8} fill="#FFFFFF" />
        <Ellipse cx={75} cy={69} rx={5} ry={3.5} fill="#1E293B" />
      </G>
    );
  }

  if (p.shape === 'lion') {
    return (
      <G>
        <Circle cx={75} cy={62} r={36} fill={p.ear} stroke={p.stroke} strokeWidth={3} />
        <Ellipse cx={75} cy={98} rx={25} ry={22} fill={p.body} stroke={p.stroke} strokeWidth={3} />
        <Ellipse cx={75} cy={101} rx={14} ry={14} fill={p.belly} />
        <Circle cx={53} cy={38} r={8} fill={p.body} />
        <Circle cx={97} cy={38} r={8} fill={p.body} />
        <Circle cx={75} cy={62} r={25} fill={p.head} />
        <Ellipse cx={75} cy={70} rx={12} ry={9} fill={p.belly} />
        <Circle cx={65} cy={58} r={3.8} fill="#1E293B" />
        <Circle cx={85} cy={58} r={3.8} fill="#1E293B" />
        <Polygon points="71,66 79,66 75,72" fill="#78350F" />
      </G>
    );
  }

  if (p.shape === 'frog') {
    return (
      <G>
        <Circle cx={57} cy={39} r={10} fill={p.head} stroke={p.stroke} strokeWidth={2.5} />
        <Circle cx={93} cy={39} r={10} fill={p.head} stroke={p.stroke} strokeWidth={2.5} />
        <Ellipse cx={75} cy={96} rx={26} ry={23} fill={p.body} stroke={p.stroke} strokeWidth={3} />
        <Ellipse cx={75} cy={98} rx={16} ry={15} fill={p.belly} />
        <Ellipse cx={75} cy={62} rx={30} ry={22} fill={p.head} stroke={p.stroke} strokeWidth={3} />
        <Circle cx={57} cy={39} r={5} fill="#FFFFFF" />
        <Circle cx={93} cy={39} r={5} fill="#FFFFFF" />
        <Circle cx={57} cy={39} r={2.6} fill="#1E293B" />
        <Circle cx={93} cy={39} r={2.6} fill="#1E293B" />
        <Path d="M62 67 Q75 76 88 67" stroke="#15803D" strokeWidth={3} fill="none" strokeLinecap="round" />
      </G>
    );
  }

  if (p.shape === 'round') {
    return (
      <G>
        <Circle cx={50} cy={40} r={11} fill={p.ear} stroke={p.stroke} strokeWidth={2.5} />
        <Circle cx={100} cy={40} r={11} fill={p.ear} stroke={p.stroke} strokeWidth={2.5} />
        <Ellipse cx={75} cy={96} rx={26} ry={24} fill={p.body} stroke={p.stroke} strokeWidth={3} />
        <Ellipse cx={75} cy={100} rx={15} ry={15} fill={p.belly} />
        <Ellipse cx={75} cy={62} rx={29} ry={24} fill={p.head} stroke={p.stroke} strokeWidth={3} />
        <Ellipse cx={75} cy={69} rx={11} ry={8} fill={p.belly} />
        <Circle cx={63} cy={58} r={4} fill="#1E293B" />
        <Circle cx={87} cy={58} r={4} fill="#1E293B" />
        <Ellipse cx={75} cy={67} rx={4.5} ry={3.2} fill="#1E293B" />
      </G>
    );
  }

  // pointed: Tilki & Kedi
  return (
    <G>
      <Ellipse cx={75} cy={96} rx={26} ry={24} fill={p.body} stroke={p.stroke} strokeWidth={3} />
      <Ellipse cx={75} cy={100} rx={15} ry={16} fill={p.belly} />
      <Polygon points="44,54 50,24 68,44" fill={p.ear} stroke={p.stroke} strokeWidth={2.5} />
      <Polygon points="106,54 100,24 82,44" fill={p.ear} stroke={p.stroke} strokeWidth={2.5} />
      <Ellipse cx={75} cy={62} rx={30} ry={24} fill={p.head} stroke={p.stroke} strokeWidth={3} />
      <Ellipse cx={62} cy={70} rx={12} ry={9} fill={p.belly} />
      <Ellipse cx={88} cy={70} rx={12} ry={9} fill={p.belly} />
      <Circle cx={63} cy={58} r={4} fill="#1E293B" />
      <Circle cx={87} cy={58} r={4} fill="#1E293B" />
      <Circle cx={75} cy={70} r={5} fill="#1E293B" />
    </G>
  );
};

const HAT_COLORS: Record<string, { main: string; trim: string }> = {
  hat_wizard: { main: '#9333EA', trim: '#FFB703' },
  hat_cap: { main: '#0EA5E9', trim: '#FFFFFF' },
  hat_beanie: { main: '#EF4444', trim: '#FDE047' },
  hat_party: { main: '#EC4899', trim: '#38BDF8' },
  hat_pirate: { main: '#1E293B', trim: '#EF4444' },
  hat_flower: { main: '#22C55E', trim: '#FB7185' },
  hat_chef: { main: '#FFFFFF', trim: '#CBD5E1' },
  hat_cowboy: { main: '#92400E', trim: '#F59E0B' },
  hat_crown: { main: '#FFB703', trim: '#EF4444' },
  hat_astronaut: { main: '#E2E8F0', trim: '#38BDF8' },
};

const GLASSES_COLORS: Record<string, { frame: string; lens: string; shape: 'round' | 'star' | 'rect' }> = {
  glasses_sun: { frame: '#1E293B', lens: '#0F172A', shape: 'rect' },
  glasses_round: { frame: '#92400E', lens: '#BAE6FD', shape: 'round' },
  glasses_star: { frame: '#F59E0B', lens: '#38BDF8', shape: 'star' },
  glasses_heart: { frame: '#EC4899', lens: '#FB7185', shape: 'round' },
  glasses_ocean: { frame: '#0284C7', lens: '#7DD3FC', shape: 'rect' },
  glasses_cat: { frame: '#7E22CE', lens: '#C084FC', shape: 'round' },
  glasses_rainbow: { frame: '#EF4444', lens: '#FDE047', shape: 'star' },
  glasses_pilot: { frame: '#475569', lens: '#38BDF8', shape: 'rect' },
  glasses_cyber: { frame: '#06B6D4', lens: '#22D3EE', shape: 'rect' },
  glasses_gold: { frame: '#D97706', lens: '#FEF08A', shape: 'round' },
};

const CAPE_COLORS: Record<string, { main: string; trim: string; isWing: boolean }> = {
  cape_super: { main: '#EF4444', trim: '#FDE047', isWing: false },
  cape_sky: { main: '#38BDF8', trim: '#FFFFFF', isWing: false },
  cape_forest: { main: '#22C55E', trim: '#FEF08A', isWing: false },
  cape_sun: { main: '#F59E0B', trim: '#FFFBEB', isWing: false },
  cape_royal: { main: '#7E22CE', trim: '#FDE047', isWing: false },
  cape_wing: { main: '#BAE6FD', trim: '#FFFFFF', isWing: true },
  cape_butterfly: { main: '#F472B6', trim: '#FDE047', isWing: true },
  cape_angel: { main: '#FFFFFF', trim: '#E0F2FE', isWing: true },
  cape_dragon: { main: '#DC2626', trim: '#F97316', isWing: true },
  cape_star: { main: '#1E1B4B', trim: '#38BDF8', isWing: false },
};

const DECOR_COLORS: Record<string, { main: string; accent: string; kind: 'balloon' | 'wand' | 'rocket' | 'star' }> = {
  decor_rainbow_balloon: { main: '#F472B6', accent: '#FFFFFF', kind: 'balloon' },
  decor_blue_balloon: { main: '#38BDF8', accent: '#E0F2FE', kind: 'balloon' },
  decor_magic_wand: { main: '#A855F7', accent: '#FDE047', kind: 'wand' },
  decor_star_buddy: { main: '#FFB703', accent: '#FEF08A', kind: 'star' },
  decor_flower: { main: '#FB7185', accent: '#FDE047', kind: 'star' },
  decor_book: { main: '#3B82F6', accent: '#FEF08A', kind: 'wand' },
  decor_kite: { main: '#22C55E', accent: '#FDE047', kind: 'balloon' },
  decor_planet: { main: '#F59E0B', accent: '#38BDF8', kind: 'star' },
  decor_garden_rocket: { main: '#EF4444', accent: '#38BDF8', kind: 'rocket' },
  decor_trophy: { main: '#FFB703', accent: '#FFFFFF', kind: 'star' },
};

const MIC_COLORS: Record<string, { head: string; handle: string; ring: string }> = {
  mic_sky: { head: '#38BDF8', handle: '#0284C7', ring: '#FFFFFF' },
  mic_mint: { head: '#22C55E', handle: '#15803D', ring: '#DCFCE7' },
  mic_candy: { head: '#F472B6', handle: '#DB2777', ring: '#FFF1F2' },
  mic_coral: { head: '#FB7185', handle: '#E11D48', ring: '#FFE4E6' },
  mic_violet: { head: '#A855F7', handle: '#6B21A8', ring: '#F3E8FF' },
  mic_silver: { head: '#CBD5E1', handle: '#475569', ring: '#FFFFFF' },
  mic_ruby: { head: '#EF4444', handle: '#991B1B', ring: '#FCA5A5' },
  mic_cosmic: { head: '#312E81', handle: '#1E1B4B', ring: '#38BDF8' },
  mic_gold: { head: '#FFB703', handle: '#92400E', ring: '#FEF08A' },
  mic_rainbow: { head: '#EC4899', handle: '#6B21A8', ring: '#FDE047' },
};

export const ShopItemArtwork: React.FC<{ itemId: string; size: number }> = ({
  itemId,
  size,
}) => {
  if (itemId.startsWith('char_')) {
    return (
      <Svg width={size} height={size} viewBox="0 0 150 132">
        <CharacterBodySvg characterId={itemId} />
      </Svg>
    );
  }

  if (itemId.startsWith('hat_')) {
    const c = HAT_COLORS[itemId] ?? HAT_COLORS.hat_wizard!;
    if (itemId === 'hat_crown' || itemId === 'hat_flower') {
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Polygon
            points="10,46 12,20 24,32 32,14 40,32 52,20 54,46"
            fill={c.main}
            stroke="#FFFFFF"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <Circle cx={32} cy={35} r={4.5} fill={c.trim} />
          <Circle cx={20} cy={38} r={3} fill={c.trim} />
          <Circle cx={44} cy={38} r={3} fill={c.trim} />
        </Svg>
      );
    }
    if (itemId === 'hat_astronaut') {
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Circle cx={32} cy={34} r={22} fill={c.main} stroke="#FFFFFF" strokeWidth={3} />
          <Ellipse cx={32} cy={34} rx={15} ry={12} fill={c.trim} stroke="#FFFFFF" strokeWidth={2} />
        </Svg>
      );
    }
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Ellipse cx={32} cy={46} rx={23} ry={7} fill={c.main} stroke="#FFFFFF" strokeWidth={2.5} />
        <Polygon points="32,10 15,45 49,45" fill={c.main} stroke="#FFFFFF" strokeWidth={2.5} />
        <Path d="M19 40 Q32 44 45 40" stroke={c.trim} strokeWidth={4} fill="none" />
        <Circle cx={32} cy={26} r={4.5} fill={c.trim} />
      </Svg>
    );
  }

  if (itemId.startsWith('glasses_')) {
    const g = GLASSES_COLORS[itemId] ?? GLASSES_COLORS.glasses_star!;
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Path d="M8 30 H56" stroke={g.frame} strokeWidth={4} strokeLinecap="round" />
        {g.shape === 'rect' ? (
          <>
            <Rect x={10} y={23} width={19} height={14} rx={5} fill={g.lens} stroke="#FFFFFF" strokeWidth={2.5} />
            <Rect x={35} y={23} width={19} height={14} rx={5} fill={g.lens} stroke="#FFFFFF" strokeWidth={2.5} />
          </>
        ) : (
          <>
            <Circle cx={20} cy={30} r={10} fill={g.lens} stroke="#FFFFFF" strokeWidth={2.5} />
            <Circle cx={44} cy={30} r={10} fill={g.lens} stroke="#FFFFFF" strokeWidth={2.5} />
          </>
        )}
      </Svg>
    );
  }

  if (itemId.startsWith('cape_')) {
    const c = CAPE_COLORS[itemId] ?? CAPE_COLORS.cape_super!;
    if (c.isWing) {
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Ellipse cx={20} cy={30} rx={12} ry={17} fill={c.main} stroke="#FFFFFF" strokeWidth={2.5} rotation={-20} origin="20, 30" />
          <Ellipse cx={44} cy={30} rx={12} ry={17} fill={c.main} stroke="#FFFFFF" strokeWidth={2.5} rotation={20} origin="44, 30" />
          <Circle cx={32} cy={30} r={6} fill={c.trim} stroke="#FFFFFF" strokeWidth={2} />
        </Svg>
      );
    }
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Path d="M20 14 L44 14 L54 52 Q32 44 10 52 Z" fill={c.main} stroke="#FFFFFF" strokeWidth={2.5} />
        <Path d="M22 14 Q32 20 42 14" stroke={c.trim} strokeWidth={4} fill="none" />
        <Circle cx={32} cy={33} r={6} fill={c.trim} />
      </Svg>
    );
  }

  if (itemId.startsWith('decor_')) {
    const d = DECOR_COLORS[itemId] ?? DECOR_COLORS.decor_garden_rocket!;
    if (d.kind === 'balloon') {
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Path d="M32 38 Q30 48 34 56" stroke="#94A3B8" strokeWidth={2.5} fill="none" />
          <Ellipse cx={32} cy={24} rx={15} ry={18} fill={d.main} stroke="#FFFFFF" strokeWidth={2.5} />
          <Circle cx={27} cy={18} r={4} fill={d.accent} opacity={0.6} />
        </Svg>
      );
    }
    if (d.kind === 'wand') {
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Path d="M16 50 L40 26" stroke={d.main} strokeWidth={5} strokeLinecap="round" />
          <Polygon
            points="43,10 46,18 54,19 48,24 49.5,32 43,28 36.5,32 38,24 32,19 40,18"
            fill={d.accent}
            stroke="#FFFFFF"
            strokeWidth={2}
          />
        </Svg>
      );
    }
    if (d.kind === 'rocket') {
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Polygon points="20,42 12,50 22,48" fill={d.main} />
          <Polygon points="44,42 52,50 42,48" fill={d.main} />
          <Ellipse cx={32} cy={30} rx={12} ry={20} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={2.5} />
          <Path d="M23 18 Q32 6 41 18 Z" fill={d.main} />
          <Circle cx={32} cy={29} r={6} fill={d.accent} stroke="#0284C7" strokeWidth={2.5} />
        </Svg>
      );
    }
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Polygon
          points="32,10 38,23 52,25 42,35 44,49 32,42 20,49 22,35 12,25 26,23"
          fill={d.main}
          stroke="#FFFFFF"
          strokeWidth={2.5}
        />
        <Circle cx={32} cy={32} r={6} fill={d.accent} />
      </Svg>
    );
  }

  // mic_*
  const m = MIC_COLORS[itemId] ?? MIC_COLORS.mic_rainbow!;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={28} y={34} width={8} height={20} rx={4} fill={m.handle} stroke="#FFFFFF" strokeWidth={2} />
      <Circle cx={32} cy={22} r={13} fill={m.head} stroke="#FFFFFF" strokeWidth={2.5} />
      <Circle cx={32} cy={22} r={5} fill={m.ring} />
    </Svg>
  );
};

export const ExplorerFoxPreview: React.FC<{
  equipped: EquippedItems;
  size?: number;
}> = ({ equipped, size = 150 }) => {
  const characterId = equipped.character ?? 'char_fox';
  const hatId = equipped.hat;
  const glassesId = equipped.glasses;
  const capeId = equipped.cape;
  const decorId = equipped.decor;
  const micId = equipped.micEffect;
  const height = Math.round(size * 0.88);

  const capeStyle = capeId ? CAPE_COLORS[capeId] : undefined;
  const glassesStyle = glassesId ? GLASSES_COLORS[glassesId] : undefined;
  const hatStyle = hatId ? HAT_COLORS[hatId] : undefined;
  const decorStyle = decorId ? DECOR_COLORS[decorId] : undefined;
  const micStyle = micId ? MIC_COLORS[micId] : undefined;

  return (
    <Svg width={size} height={height} viewBox="0 0 150 132">
      {/* Pelerin / Kanat */}
      {capeStyle && (
        capeStyle.isWing ? (
          <G>
            <Ellipse cx={42} cy={84} rx={18} ry={24} fill={capeStyle.main} stroke="#FFFFFF" strokeWidth={2.5} rotation={-22} origin="42, 84" />
            <Ellipse cx={108} cy={84} rx={18} ry={24} fill={capeStyle.main} stroke="#FFFFFF" strokeWidth={2.5} rotation={22} origin="108, 84" />
          </G>
        ) : (
          <Path
            d="M46 64 L104 64 L120 122 Q75 112 30 122 Z"
            fill={capeStyle.main}
            stroke="#FFFFFF"
            strokeWidth={3}
          />
        )
      )}

      {/* Sol Yan Dekor */}
      {decorStyle && (
        decorStyle.kind === 'rocket' ? (
          <Ellipse cx={22} cy={95} rx={10} ry={18} fill="#FFFFFF" stroke={decorStyle.main} strokeWidth={3} />
        ) : decorStyle.kind === 'balloon' ? (
          <G>
            <Path d="M24 78 Q22 96 26 112" stroke="#94A3B8" strokeWidth={2.5} fill="none" />
            <Ellipse cx={24} cy={62} rx={13} ry={16} fill={decorStyle.main} stroke="#FFFFFF" strokeWidth={2.5} />
          </G>
        ) : (
          <G>
            <Path d="M16 110 L32 82" stroke={decorStyle.main} strokeWidth={4} strokeLinecap="round" />
            <Circle cx={33} cy={78} r={7} fill={decorStyle.accent} stroke="#FFFFFF" strokeWidth={2} />
          </G>
        )
      )}

      {/* Seçilen Karakter */}
      <CharacterBodySvg characterId={characterId} />

      {/* Gözlük */}
      {glassesStyle && (
        <>
          <Path d="M46 58 H104" stroke={glassesStyle.frame} strokeWidth={3} />
          <Circle cx={63} cy={58} r={9} fill={glassesStyle.lens} opacity={0.85} stroke="#FFFFFF" strokeWidth={2} />
          <Circle cx={87} cy={58} r={9} fill={glassesStyle.lens} opacity={0.85} stroke="#FFFFFF" strokeWidth={2} />
        </>
      )}

      {/* Şapka / Taç / Kask */}
      {hatStyle && (
        hatId === 'hat_crown' || hatId === 'hat_flower' ? (
          <Polygon
            points="51,40 53,16 64,26 75,10 86,26 97,16 99,40"
            fill={hatStyle.main}
            stroke="#FFFFFF"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        ) : hatId === 'hat_astronaut' ? (
          <Circle cx={75} cy={62} r={34} fill={hatStyle.trim} opacity={0.22} stroke={hatStyle.main} strokeWidth={4} />
        ) : (
          <G>
            <Ellipse cx={75} cy={38} rx={28} ry={7} fill={hatStyle.main} stroke="#FFFFFF" strokeWidth={2.5} />
            <Polygon points="75,6 56,37 94,37" fill={hatStyle.main} stroke="#FFFFFF" strokeWidth={2.5} />
            <Circle cx={75} cy={24} r={4.5} fill={hatStyle.trim} />
          </G>
        )
      )}

      {/* Mikrofon */}
      {micStyle && (
        <G>
          <Rect x={115} y={84} width={7} height={18} rx={3.5} fill={micStyle.handle} stroke="#FFFFFF" strokeWidth={2} />
          <Circle cx={118.5} cy={76} r={9} fill={micStyle.head} stroke="#FFFFFF" strokeWidth={2.5} />
        </G>
      )}
    </Svg>
  );
};
