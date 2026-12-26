import React, { useMemo } from 'react';
import type {
  CritterType,
  HostTier,
  MazeDifficulty,
  PaperConfig,
  ThemeId,
  ThemeOption,
} from '../types/print';
import {
  generateSpiderWebMaze,
  type SpiderAnchorPlacement,
} from '../utils/spiderWebMaze';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white line art for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#18181B]', 'bg-[#71717A]'],
  },
  {
    id: 'midnight-halloween',
    name: 'Midnight Halloween',
    description: 'Moonlit mist paper with indigo silk & pumpkin accents',
    isPro: true,
    swatchClasses: ['bg-[#F7F6FC]', 'bg-[#1E1B4B]', 'bg-[#D9531E]'],
  },
  {
    id: 'autumn-harvest',
    name: 'Autumn Harvest',
    description: 'Warm parchment cream with espresso web & rust accents',
    isPro: true,
    swatchClasses: ['bg-[#FDF8F1]', 'bg-[#3E2723]', 'bg-[#B93815]'],
  },
  {
    id: 'pastel-storybook',
    name: 'Pastel Storybook',
    description: 'Soft blush-cream with plum silk & coral-sage details',
    isPro: true,
    swatchClasses: ['bg-[#FCF9FB]', 'bg-[#4E3E6E]', 'bg-[#D9654C]'],
  },
];

interface ThemeVectorPalette {
  pageFill: string;
  webWallStroke: string;
  outerRimStroke: string;
  anchorStroke: string;
  headlineFill: string;
  storyFill: string;
  escapeFill: string;
  arrowStroke: string;
  spiderBody: string;
  spiderStripe: string;
  spiderCheek: string;
  spiderLegs: string;
  bubbleFill: string;
  bubbleStroke: string;
  bubbleText: string;
  critterPrimary: string;
  critterAccent: string;
  critterWingFill: string;
  solutionStroke: string;
  answerBadgeFill: string;
  answerBadgeText: string;
  metaTextFill: string;
  decorPrimary: string;
  decorSecondary: string;
  titleFont: string;
  storyFont: string;
  metaFont: string;
}

const THEME_PALETTES: Record<ThemeId, ThemeVectorPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    webWallStroke: '#1D1D1F',
    outerRimStroke: '#121214',
    anchorStroke: '#2E2E32',
    headlineFill: '#111111',
    storyFill: '#222222',
    escapeFill: '#18181B',
    arrowStroke: '#1F1F23',
    spiderBody: '#141416',
    spiderStripe: '#FFFFFF',
    spiderCheek: '#8E8E93',
    spiderLegs: '#18181B',
    bubbleFill: '#FFFFFF',
    bubbleStroke: '#1D1D1F',
    bubbleText: '#18181B',
    critterPrimary: '#18181B',
    critterAccent: '#FFFFFF',
    critterWingFill: '#FFFFFF',
    solutionStroke: '#3F3F46',
    answerBadgeFill: '#18181B',
    answerBadgeText: '#FFFFFF',
    metaTextFill: '#6B7280',
    decorPrimary: '#18181B',
    decorSecondary: '#71717A',
    titleFont: '"Helvetica", Arial, sans-serif',
    storyFont: '"Times", Georgia, serif',
    metaFont: '"Courier", monospace',
  },
  'midnight-halloween': {
    pageFill: '#F7F6FC',
    webWallStroke: '#2E2A5E',
    outerRimStroke: '#1E1B4B',
    anchorStroke: '#4A4384',
    headlineFill: '#D9531E',
    storyFill: '#2D2760',
    escapeFill: '#D9531E',
    arrowStroke: '#D9531E',
    spiderBody: '#1E1B4B',
    spiderStripe: '#F59E0B',
    spiderCheek: '#F97316',
    spiderLegs: '#1E1B4B',
    bubbleFill: '#FFFFFF',
    bubbleStroke: '#4A4384',
    bubbleText: '#4338CA',
    critterPrimary: '#1E1B4B',
    critterAccent: '#F59E0B',
    critterWingFill: '#EDE9FE',
    solutionStroke: '#EA580C',
    answerBadgeFill: '#1E1B4B',
    answerBadgeText: '#FEF3C7',
    metaTextFill: '#5B568A',
    decorPrimary: '#F59E0B',
    decorSecondary: '#6D28D9',
    titleFont: '"Helvetica", Arial, sans-serif',
    storyFont: '"Times", Georgia, serif',
    metaFont: '"Courier", monospace',
  },
  'autumn-harvest': {
    pageFill: '#FDF8F1',
    webWallStroke: '#5D4037',
    outerRimStroke: '#3E2723',
    anchorStroke: '#7B5B4E',
    headlineFill: '#B93815',
    storyFill: '#4E342E',
    escapeFill: '#B93815',
    arrowStroke: '#B45309',
    spiderBody: '#3E2723',
    spiderStripe: '#F59E0B',
    spiderCheek: '#EA580C',
    spiderLegs: '#3E2723',
    bubbleFill: '#FFFDF9',
    bubbleStroke: '#6D4C41',
    bubbleText: '#B45309',
    critterPrimary: '#3E2723',
    critterAccent: '#D97706',
    critterWingFill: '#FEF3C7',
    solutionStroke: '#C2410C',
    answerBadgeFill: '#4E342E',
    answerBadgeText: '#FEF3C7',
    metaTextFill: '#7D6357',
    decorPrimary: '#C2410C',
    decorSecondary: '#D97706',
    titleFont: '"Helvetica", Arial, sans-serif',
    storyFont: '"Times", Georgia, serif',
    metaFont: '"Courier", monospace',
  },
  'pastel-storybook': {
    pageFill: '#FCF9FB',
    webWallStroke: '#6D5C8E',
    outerRimStroke: '#4E3E6E',
    anchorStroke: '#8E7DAB',
    headlineFill: '#D9654C',
    storyFill: '#4E3E6E',
    escapeFill: '#3F837F',
    arrowStroke: '#3F837F',
    spiderBody: '#4E3E6E',
    spiderStripe: '#F6C6B8',
    spiderCheek: '#F2948A',
    spiderLegs: '#4E3E6E',
    bubbleFill: '#FFFFFF',
    bubbleStroke: '#8E7DAB',
    bubbleText: '#6D5C8E',
    critterPrimary: '#4E3E6E',
    critterAccent: '#E06D53',
    critterWingFill: '#E6F4F1',
    solutionStroke: '#E06D53',
    answerBadgeFill: '#4E3E6E',
    answerBadgeText: '#FFF5F2',
    metaTextFill: '#7E7196',
    decorPrimary: '#6EB5B0',
    decorSecondary: '#E89B8B',
    titleFont: '"Helvetica", Arial, sans-serif',
    storyFont: '"Times", Georgia, serif',
    metaFont: '"Courier", monospace',
  },
};

const DIFFICULTY_LABELS: Record<MazeDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

function wrapWords(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const rawWord of words) {
    const word = rawWord.length > maxCharsPerLine + 4
      ? rawWord.slice(0, maxCharsPerLine + 4)
      : rawWord;
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxCharsPerLine) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  // Append any remaining words cleanly onto the final line if there's room
  const usedWordCount = lines.join(' ').split(' ').length;
  if (usedWordCount < words.length && lines.length > 0) {
    const remaining = words.slice(usedWordCount).join(' ');
    const lastIdx = lines.length - 1;
    const combined = `${lines[lastIdx]} ${remaining}`.trim();
    lines[lastIdx] =
      combined.length > maxCharsPerLine + 5
        ? `${combined.slice(0, maxCharsPerLine + 4).trimEnd()}…`
        : combined;
  }

  return lines;
}

function wrapHeadline(text: string): { lines: string[]; fontSize: number; lineHeight: number } {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return { lines: [], fontSize: 27, lineHeight: 29 };
  }

  // Match classic stacked silhouette for default phrase
  if (cleaned.toUpperCase() === 'CAUGHT IN THE WEB!') {
    return {
      lines: [cleaned.slice(0, 6), cleaned.slice(7, 13), cleaned.slice(14)],
      fontSize: 27,
      lineHeight: 28.5,
    };
  }

  const lines = wrapWords(cleaned, 11, 3);
  const longest = Math.max(...lines.map((l) => l.length), 6);
  const fontSize = longest > 13 ? 19.5 : longest > 10 ? 22.5 : 26;
  const lineHeight = fontSize * 1.08;
  return { lines, fontSize, lineHeight };
}

function SleepingSpiderGraphic({
  anchor,
  palette,
}: {
  anchor: SpiderAnchorPlacement;
  palette: ThemeVectorPalette;
}) {
  // Align spider facing down-right along the NW anchor silk strand
  const bodyAngle = anchor.angleDeg + 180;

  return (
    <g>
      {/* Cute sleeping spider perched on the diagonal silk strand */}
      <g transform={`translate(${anchor.x.toFixed(2)}, ${anchor.y.toFixed(2)}) rotate(${bodyAngle.toFixed(2)})`}>
        {/* 4 Left Legs */}
        <path
          d="M -6 -5 L -13 -13 L -19 -11"
          fill="none"
          stroke={palette.spiderLegs}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M -2 -6 L -6 -16 L -12 -18"
          fill="none"
          stroke={palette.spiderLegs}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 2 -6 L 5 -16 L 1 -20"
          fill="none"
          stroke={palette.spiderLegs}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 6 -5 L 13 -13 L 16 -18"
          fill="none"
          stroke={palette.spiderLegs}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 4 Right Legs */}
        <path
          d="M -6 5 L -13 13 L -19 11"
          fill="none"
          stroke={palette.spiderLegs}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M -2 6 L -6 16 L -12 18"
          fill="none"
          stroke={palette.spiderLegs}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 2 6 L 5 16 L 1 20"
          fill="none"
          stroke={palette.spiderLegs}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 6 5 L 13 13 L 16 18"
          fill="none"
          stroke={palette.spiderLegs}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Plump Striped Abdomen */}
        <ellipse
          cx={-6}
          cy={0}
          rx={10.5}
          ry={8.2}
          fill={palette.spiderBody}
          stroke={palette.spiderLegs}
          strokeWidth={0.8}
        />
        {/* Hand-drawn concentric back stripes like the reference illustration */}
        <path
          d="M -11 -5.2 Q -7.5 0 -11 5.2"
          fill="none"
          stroke={palette.spiderStripe}
          strokeWidth={1.2}
          strokeLinecap="round"
        />
        <path
          d="M -6.5 -6.2 Q -3 0 -6.5 6.2"
          fill="none"
          stroke={palette.spiderStripe}
          strokeWidth={1.2}
          strokeLinecap="round"
        />
        <path
          d="M -2.2 -5.2 Q 0.8 0 -2.2 5.2"
          fill="none"
          stroke={palette.spiderStripe}
          strokeWidth={1.1}
          strokeLinecap="round"
        />

        {/* Cute Round Head */}
        <circle cx={8.2} cy={0} r={5.4} fill={palette.spiderBody} />

        {/* Closed Peaceful Sleeping Eyes */}
        <path
          d="M 8.5 -3.1 Q 10.2 -2.1 8.5 -1.1"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={1.0}
          strokeLinecap="round"
        />
        <path
          d="M 8.5 1.1 Q 10.2 2.1 8.5 3.1"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={1.0}
          strokeLinecap="round"
        />

        {/* Tiny Rosy Cheeks */}
        <circle cx={11.1} cy={-3.4} r={1.2} fill={palette.spiderCheek} />
        <circle cx={11.1} cy={3.4} r={1.2} fill={palette.spiderCheek} />
      </g>

      {/* Floating "Z Z Z" Sleeping Speech Bubble */}
      <g transform={`translate(${(anchor.x + 15).toFixed(2)}, ${(anchor.y - 2).toFixed(2)})`}>
        <path
          d="M 2 7 C 11 4 14 -6 25 -15 C 34 -22 46 -22 50 -14 C 54 -6 46 6 35 11 C 24 16 12 13 2 7 Z"
          fill={palette.bubbleFill}
          stroke={palette.bubbleStroke}
          strokeWidth={1.1}
          strokeLinejoin="round"
        />
        <text
          x={18}
          y={7}
          fill={palette.bubbleText}
          fontFamily={palette.titleFont}
          fontSize={7.5}
          fontWeight={700}
          transform="rotate(-12 18 7)"
        >
          Z
        </text>
        <text
          x={27}
          y={1}
          fill={palette.bubbleText}
          fontFamily={palette.titleFont}
          fontSize={9.5}
          fontWeight={700}
          transform="rotate(-10 27 1)"
        >
          Z
        </text>
        <text
          x={36}
          y={-6}
          fill={palette.bubbleText}
          fontFamily={palette.titleFont}
          fontSize={11.5}
          fontWeight={700}
          transform="rotate(-8 36 -6)"
        >
          Z
        </text>
      </g>
    </g>
  );
}

function CenterCritterGraphic({
  critter,
  cx,
  cy,
  hubRadius,
  palette,
}: {
  critter: CritterType;
  cx: number;
  cy: number;
  hubRadius: number;
  palette: ThemeVectorPalette;
}) {
  const scale = Math.min(1.08, Math.max(0.76, hubRadius / 21));

  return (
    <g transform={`translate(${cx.toFixed(2)}, ${cy.toFixed(2)}) scale(${scale.toFixed(3)})`}>
      {critter === 'fly' ? (
        <g transform="rotate(-18)">
          {/* Tiny legs */}
          <path
            d="M -3 -3 L -8 -7 M 0 -3 L -2 -9 M 3 -2 L 8 -7 M -3 3 L -8 7 M 0 3 L -2 9 M 3 2 L 8 7"
            fill="none"
            stroke={palette.critterPrimary}
            strokeWidth={0.95}
            strokeLinecap="round"
          />
          {/* Wings */}
          <ellipse
            cx={-2.5}
            cy={-6}
            rx={6.2}
            ry={3.2}
            transform="rotate(-24 -2.5 -6)"
            fill={palette.critterWingFill}
            stroke={palette.critterPrimary}
            strokeWidth={1.0}
          />
          <ellipse
            cx={-2.5}
            cy={6}
            rx={6.2}
            ry={3.2}
            transform="rotate(24 -2.5 6)"
            fill={palette.critterWingFill}
            stroke={palette.critterPrimary}
            strokeWidth={1.0}
          />
          {/* Abdomen & head */}
          <ellipse cx={-3.5} cy={0} rx={5.6} ry={3.8} fill={palette.critterPrimary} />
          <line
            x1={-5.5}
            y1={-3.2}
            x2={-5.5}
            y2={3.2}
            stroke={palette.critterAccent}
            strokeWidth={0.9}
          />
          <line
            x1={-2.5}
            y1={-3.5}
            x2={-2.5}
            y2={3.5}
            stroke={palette.critterAccent}
            strokeWidth={0.9}
          />
          <circle cx={4.2} cy={0} r={3.1} fill={palette.critterPrimary} />
          <circle cx={5.6} cy={-1.3} r={1.0} fill="#FFFFFF" />
          <circle cx={5.6} cy={1.3} r={1.0} fill="#FFFFFF" />
        </g>
      ) : critter === 'ant' ? (
        <g transform="rotate(-20)">
          {/* 6 legs */}
          <path
            d="M -3 -2 L -7 -7 L -10 -6 M 0 -2 L 0 -8 L -2 -9 M 3 -2 L 6 -7 L 9 -6 M -3 2 L -7 7 L -10 6 M 0 2 L 0 8 L -2 9 M 3 2 L 6 7 L 9 6"
            fill="none"
            stroke={palette.critterPrimary}
            strokeWidth={0.95}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Antennae */}
          <path
            d="M 8 -1.5 Q 11.5 -3.5 13 -6 M 8 1.5 Q 11.5 3.5 13 6"
            fill="none"
            stroke={palette.critterPrimary}
            strokeWidth={0.95}
            strokeLinecap="round"
          />
          {/* 3-segment body */}
          <ellipse cx={-6.5} cy={0} rx={4.5} ry={3.4} fill={palette.critterPrimary} />
          <ellipse cx={0} cy={0} rx={3.0} ry={2.3} fill={palette.critterPrimary} />
          <circle cx={6.0} cy={0} r={3.1} fill={palette.critterPrimary} />
          <circle cx={7.2} cy={-1.1} r={0.85} fill="#FFFFFF" />
          <circle cx={7.2} cy={1.1} r={0.85} fill="#FFFFFF" />
        </g>
      ) : critter === 'ladybug' ? (
        <g transform="rotate(-15)">
          {/* 6 stubby legs */}
          <path
            d="M -4 -6 L -7 -9 M 0 -7 L 0 -10 M 4 -6 L 7 -9 M -4 6 L -7 9 M 0 7 L 0 10 M 4 6 L 7 9"
            fill="none"
            stroke={palette.critterPrimary}
            strokeWidth={1.05}
            strokeLinecap="round"
          />
          {/* Antennae */}
          <path
            d="M 8 -2 Q 11 -4.5 12 -3.5 M 8 2 Q 11 4.5 12 3.5"
            fill="none"
            stroke={palette.critterPrimary}
            strokeWidth={0.95}
            strokeLinecap="round"
          />
          {/* Head */}
          <circle cx={6.2} cy={0} r={3.6} fill={palette.critterPrimary} />
          <circle cx={7.4} cy={-1.3} r={0.8} fill="#FFFFFF" />
          <circle cx={7.4} cy={1.3} r={0.8} fill="#FFFFFF" />
          {/* Shell */}
          <ellipse
            cx={-1.6}
            cy={0}
            rx={7.6}
            ry={6.5}
            fill={palette.critterAccent === '#FFFFFF' ? '#FFFFFF' : palette.critterAccent}
            stroke={palette.critterPrimary}
            strokeWidth={1.2}
          />
          {/* Wing seam */}
          <line
            x1={-9.0}
            y1={0}
            x2={4.8}
            y2={0}
            stroke={palette.critterPrimary}
            strokeWidth={1.05}
          />
          {/* Spots */}
          <circle cx={-5.2} cy={-2.8} r={1.25} fill={palette.critterPrimary} />
          <circle cx={-0.8} cy={-3.5} r={1.35} fill={palette.critterPrimary} />
          <circle cx={-5.2} cy={2.8} r={1.25} fill={palette.critterPrimary} />
          <circle cx={-0.8} cy={3.5} r={1.35} fill={palette.critterPrimary} />
          <circle cx={2.2} cy={-1.8} r={1.0} fill={palette.critterPrimary} />
          <circle cx={2.2} cy={1.8} r={1.0} fill={palette.critterPrimary} />
        </g>
      ) : (
        /* Beetle */
        <g transform="rotate(-15)">
          {/* 6 legs */}
          <path
            d="M -4 -5 L -8 -9 L -10 -7 M 0 -6 L 0 -10 L -2 -11 M 4 -5 L 8 -9 L 10 -7 M -4 5 L -8 9 L -10 7 M 0 6 L 0 10 L -2 11 M 4 5 L 8 9 L 10 7"
            fill="none"
            stroke={palette.critterPrimary}
            strokeWidth={1.0}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Cute curved horns */}
          <path
            d="M 8 -2.2 Q 12.5 -4.5 13 -1.2 M 8 2.2 Q 12.5 4.5 13 1.2"
            fill="none"
            stroke={palette.critterPrimary}
            strokeWidth={1.25}
            strokeLinecap="round"
          />
          {/* Head & thorax */}
          <circle cx={6.0} cy={0} r={3.5} fill={palette.critterPrimary} />
          <circle cx={7.2} cy={-1.4} r={0.8} fill="#FFFFFF" />
          <circle cx={7.2} cy={1.4} r={0.8} fill="#FFFFFF" />
          {/* Carapace */}
          <ellipse
            cx={-2.2}
            cy={0}
            rx={7.4}
            ry={5.6}
            fill={palette.critterPrimary}
          />
          <line
            x1={-9.0}
            y1={0}
            x2={3.8}
            y2={0}
            stroke={palette.critterWingFill}
            strokeWidth={0.9}
          />
          <path
            d="M -5 -3.6 Q -1 -4.6 2 -3.0 M -5 3.6 Q -1 4.6 2 3.0"
            fill="none"
            stroke={palette.critterAccent === '#FFFFFF' ? '#D4D4D8' : palette.critterAccent}
            strokeWidth={1.1}
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
}

function ThemeAccentMotifs({
  themeId,
  widthPt,
  heightPt,
  marginPt,
  palette,
}: {
  themeId: ThemeId;
  widthPt: number;
  heightPt: number;
  marginPt: number;
  palette: ThemeVectorPalette;
}) {
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;

  if (themeId === 'midnight-halloween') {
    const moonX = innerX + innerW - 34;
    const moonY = innerY + 30;
    return (
      <g>
        {/* Minimalist flat crescent moon */}
        <path
          d={`M ${moonX + 6} ${moonY - 12} A 13 13 0 1 0 ${moonX + 6} ${moonY + 12} A 10 10 0 1 1 ${moonX + 6} ${moonY - 12} Z`}
          fill={palette.decorPrimary}
        />
        {/* Two crisp 4-point stars */}
        <path
          d={`M ${moonX - 24} ${moonY - 8} L ${moonX - 22.5} ${moonY - 4} L ${moonX - 18.5} ${moonY - 2.5} L ${moonX - 22.5} ${moonY - 1} L ${moonX - 24} ${moonY + 3} L ${moonX - 25.5} ${moonY - 1} L ${moonX - 29.5} ${moonY - 2.5} L ${moonX - 25.5} ${moonY - 4} Z`}
          fill={palette.decorSecondary}
        />
        <circle cx={moonX - 14} cy={moonY + 11} r={1.8} fill={palette.decorPrimary} />
      </g>
    );
  }

  if (themeId === 'autumn-harvest') {
    const lx1 = innerX + innerW - 32;
    const ly1 = innerY + 30;
    const lx2 = innerX + 34;
    const ly2 = innerY + innerH - 48;
    return (
      <g>
        {/* Minimalist flat autumn leaf (top-right corner) */}
        <g transform={`translate(${lx1.toFixed(1)}, ${ly1.toFixed(1)}) rotate(28)`}>
          <path
            d="M 0 -11 C 7 -6 8 4 0 10 C -8 4 -7 -6 0 -11 Z"
            fill={palette.decorPrimary}
          />
          <line x1={0} y1={-8} x2={0} y2={13} stroke={palette.pageFill} strokeWidth={1.0} />
        </g>
        {/* Small companion leaf (bottom-left corner) */}
        <g transform={`translate(${lx2.toFixed(1)}, ${ly2.toFixed(1)}) rotate(-34) scale(0.85)`}>
          <path
            d="M 0 -11 C 7 -6 8 4 0 10 C -8 4 -7 -6 0 -11 Z"
            fill={palette.decorSecondary}
          />
          <line x1={0} y1={-8} x2={0} y2={13} stroke={palette.pageFill} strokeWidth={1.0} />
        </g>
      </g>
    );
  }

  if (themeId === 'pastel-storybook') {
    const sx = innerX + innerW - 32;
    const sy = innerY + 30;
    const bx = innerX + 34;
    const by = innerY + innerH - 46;
    return (
      <g>
        {/* Delicate pastel sparkles & dewdrops */}
        <circle cx={sx} cy={sy} r={4.2} fill={palette.decorPrimary} />
        <circle cx={sx - 12} cy={sy + 9} r={2.4} fill={palette.decorSecondary} />
        <circle cx={sx + 10} cy={sy + 12} r={2.0} fill={palette.decorPrimary} />
        <circle cx={bx} cy={by} r={3.6} fill={palette.decorSecondary} />
        <circle cx={bx + 11} cy={by + 7} r={2.1} fill={palette.decorPrimary} />
      </g>
    );
  }

  return null;
}

export interface SpiderWebCanvasProps {
  difficulty: MazeDifficulty;
  seed: number;
  includeAnswerKey: boolean;
  headline: string;
  storyNote: string;
  escapeLabel: string;
  critter: CritterType;
  showSpider: boolean;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function SpiderWebCanvas({
  difficulty,
  seed,
  includeAnswerKey,
  headline,
  storyNote,
  escapeLabel,
  critter,
  showSpider,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: SpiderWebCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const maze = useMemo(
    () => generateSpiderWebMaze(difficulty, seed, widthPt, heightPt, marginPt),
    [difficulty, seed, widthPt, heightPt, marginPt]
  );

  const headlineLayout = useMemo(() => wrapHeadline(headline), [headline]);
  const storyLines = useMemo(() => wrapWords(storyNote, 20, 5), [storyNote]);
  const displayEscape = escapeLabel.trim();

  const pages: Array<{ pageNumber: number; isAnswerKey: boolean }> = includeAnswerKey
    ? [
        { pageNumber: 1, isAnswerKey: false },
        { pageNumber: 2, isAnswerKey: true },
      ]
    : [{ pageNumber: 1, isAnswerKey: false }];

  const totalPages = pages.length;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // Top-left headline anchor inside the wide upper-left silk wedge
  const titleCenterX = innerX + innerW * 0.305;
  const titleStartY = innerY + 62;

  // Top-right story note anchor inside the upper-right silk wedge
  const storyX = centerX + innerW * 0.168;
  const storyStartY = innerY + 72;

  // Graceful curly looping escape arrow emerging from bottom doorway
  const doorX = maze.exit.doorMid.x;
  const doorY = maze.exit.doorMid.y;
  const loopPathD = [
    `M ${(doorX + 1).toFixed(2)} ${(doorY + 5).toFixed(2)}`,
    `C ${(doorX - 1).toFixed(2)} ${(doorY + 23).toFixed(2)},`,
    `${(doorX + 17).toFixed(2)} ${(doorY + 27).toFixed(2)},`,
    `${(doorX + 16).toFixed(2)} ${(doorY + 19).toFixed(2)}`,
    `C ${(doorX + 15).toFixed(2)} ${(doorY + 12).toFixed(2)},`,
    `${(doorX + 1).toFixed(2)} ${(doorY + 20).toFixed(2)},`,
    `${(doorX + 4).toFixed(2)} ${(doorY + 37).toFixed(2)}`,
    `C ${(doorX + 7).toFixed(2)} ${(doorY + 50).toFixed(2)},`,
    `${(doorX + 20).toFixed(2)} ${(doorY + 53).toFixed(2)},`,
    `${(doorX + 35).toFixed(2)} ${(doorY + 50).toFixed(2)}`,
  ].join(' ');
  const arrowTipX = doorX + 36;
  const arrowTipY = doorY + 50;
  const arrowHeadD = `M ${(arrowTipX - 6.5).toFixed(2)} ${(arrowTipY - 4.2).toFixed(2)} L ${arrowTipX.toFixed(2)} ${arrowTipY.toFixed(2)} L ${(arrowTipX - 5.2).toFixed(2)} ${(arrowTipY + 5.2).toFixed(2)}`;
  const escapeTextX = arrowTipX + 9;
  const escapeTextY = arrowTipY + 5;

  const footerY = innerY + innerH - 6;

  return (
    <>
      {pages.map(({ pageNumber, isAnswerKey }, pageIndex) => {
        const ariaTitle = headline.trim() || 'Spider Web Maze';
        const ariaLabel = isAnswerKey
          ? `${ariaTitle} — Answer Key (Page ${pageNumber} of ${totalPages})`
          : `${ariaTitle} — Puzzle Sheet (Page ${pageNumber} of ${totalPages})`;

        return (
          <div
            key={`${paper.id}-${pageNumber}-${isAnswerKey ? 'key' : 'maze'}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={ariaLabel}
            >
              {/* Full-bleed flat printable page background */}
              <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

              {/* Subtle theme-specific corner motifs (Pro themes only, flat vectors) */}
              <ThemeAccentMotifs
                themeId={themeId}
                widthPt={widthPt}
                heightPt={heightPt}
                marginPt={marginPt}
                palette={palette}
              />

              {/* Outer Anchor Silk Strands radiating to safe margin */}
              <g>
                {maze.anchorStrands.map((strand) => (
                  <line
                    key={`anchor-${strand.spokeIndex}`}
                    x1={strand.start.x}
                    y1={strand.start.y}
                    x2={strand.end.x}
                    y2={strand.end.y}
                    stroke={palette.anchorStroke}
                    strokeWidth={maze.strokeWidth}
                    strokeLinecap="round"
                  />
                ))}
              </g>

              {/* Answer Key Escape Solution Trail (rendered beneath critter, cleanly inside corridors) */}
              {isAnswerKey ? (
                <g>
                  {/* Paper-colored halo casing for crisp legibility on every printer */}
                  <path
                    d={maze.solutionPathD}
                    fill="none"
                    stroke={palette.pageFill}
                    strokeWidth={maze.solutionStrokeWidth + 2.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={maze.solutionPathD}
                    fill="none"
                    stroke={palette.solutionStroke}
                    strokeWidth={maze.solutionStrokeWidth}
                    strokeDasharray="6 4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              ) : null}

              {/* Interior Spider Web Maze Walls */}
              <g>
                {maze.wallPaths.map((d, idx) => (
                  <path
                    key={`wall-${idx}`}
                    d={d}
                    fill="none"
                    stroke={palette.webWallStroke}
                    strokeWidth={maze.strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </g>

              {/* Outer Scalloped Web Perimeter */}
              <g>
                {maze.outerRimPaths.map((d, idx) => (
                  <path
                    key={`rim-${idx}`}
                    d={d}
                    fill="none"
                    stroke={palette.outerRimStroke}
                    strokeWidth={maze.strokeWidth + 0.25}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </g>

              {/* Trapped Center Critter */}
              <CenterCritterGraphic
                critter={critter}
                cx={maze.cx}
                cy={maze.cy}
                hubRadius={maze.hubRadius}
                palette={palette}
              />

              {/* Optional Sleeping Spider perched on the upper-left anchor strand */}
              {showSpider ? (
                <SleepingSpiderGraphic anchor={maze.spiderAnchor} palette={palette} />
              ) : null}

              {/* Upper-Left Bold Stacked Tilted Headline */}
              {headlineLayout.lines.length > 0 ? (
                <g transform={`rotate(-13 ${titleCenterX.toFixed(1)} ${(titleStartY + 26).toFixed(1)})`}>
                  {headlineLayout.lines.map((line, idx) => (
                    <text
                      key={`hl-${idx}`}
                      x={titleCenterX}
                      y={titleStartY + idx * headlineLayout.lineHeight}
                      fill={palette.headlineFill}
                      fontFamily={palette.titleFont}
                      fontSize={headlineLayout.fontSize}
                      fontWeight={700}
                      letterSpacing={0.3}
                      textAnchor="middle"
                      dominantBaseline="alphabetic"
                    >
                      {line}
                    </text>
                  ))}
                </g>
              ) : null}

              {/* Answer Key Pill Tag (Page 2 only, crisp flat vector badge tucked cleanly below headline) */}
              {isAnswerKey ? (
                <g transform={`translate(${(innerX + 12).toFixed(1)}, ${(innerY + 8).toFixed(1)})`}>
                  <rect
                    x={0}
                    y={0}
                    width={96}
                    height={20}
                    rx={4}
                    fill={palette.answerBadgeFill}
                  />
                  <text
                    x={48}
                    y={13.5}
                    fill={palette.answerBadgeText}
                    fontFamily={palette.titleFont}
                    fontSize={9.5}
                    fontWeight={700}
                    letterSpacing={1.1}
                    textAnchor="middle"
                    dominantBaseline="alphabetic"
                  >
                    ANSWER KEY
                  </text>
                </g>
              ) : null}

              {/* Upper-Right Italic Story Note */}
              {storyLines.length > 0 ? (
                <g transform={`rotate(7 ${storyX.toFixed(1)} ${storyStartY.toFixed(1)})`}>
                  {storyLines.map((line, idx) => (
                    <text
                      key={`story-${idx}`}
                      x={storyX}
                      y={storyStartY + idx * 16.5}
                      fill={palette.storyFill}
                      fontFamily={palette.storyFont}
                      fontSize={12.5}
                      fontStyle="italic"
                      fontWeight={400}
                      textAnchor="start"
                      dominantBaseline="alphabetic"
                    >
                      {line}
                    </text>
                  ))}
                </g>
              ) : null}

              {/* Bottom Exit Curly Arrow & Escape Label */}
              <g>
                <path
                  d={loopPathD}
                  fill="none"
                  stroke={palette.arrowStroke}
                  strokeWidth={1.25}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={arrowHeadD}
                  fill="none"
                  stroke={palette.arrowStroke}
                  strokeWidth={1.25}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {displayEscape ? (
                  <text
                    x={escapeTextX}
                    y={escapeTextY}
                    fill={palette.escapeFill}
                    fontFamily={palette.storyFont}
                    fontSize={17}
                    fontStyle="italic"
                    fontWeight={400}
                    textAnchor="start"
                    dominantBaseline="alphabetic"
                    transform={`rotate(-12 ${escapeTextX.toFixed(1)} ${escapeTextY.toFixed(1)})`}
                  >
                    {displayEscape}
                  </text>
                ) : null}
              </g>

              {/* Subtle Footer Metadata (Left) — Puzzle Reference on Answer Key */}
              {isAnswerKey ? (
                <text
                  x={innerX + 8}
                  y={footerY}
                  fill={palette.metaTextFill}
                  fontFamily={palette.metaFont}
                  fontSize={8}
                  textAnchor="start"
                  dominantBaseline="alphabetic"
                >
                  {`${DIFFICULTY_LABELS[difficulty]} · Maze #${maze.seed}`}
                </text>
              ) : null}

              {/* Conditional Free-Tier Watermark (NEVER on Pro themes or Pro tier) */}
              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerY}
                  fill="#999999"
                  fontFamily={palette.titleFont}
                  fontSize={8}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}

              {/* Subtle Page Number (Right, shown only when Answer Key makes 2 pages) */}
              {totalPages > 1 ? (
                <text
                  x={innerX + innerW - 8}
                  y={footerY}
                  fill={palette.metaTextFill}
                  fontFamily={palette.metaFont}
                  fontSize={8}
                  fontWeight={700}
                  textAnchor="end"
                  dominantBaseline="alphabetic"
                >
                  {`Page ${pageNumber} of ${totalPages}`}
                </text>
              ) : null}
            </svg>
          </div>
        );
      })}
    </>
  );
}
