export const COLOR_TOKENS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'muted',
  'muted-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'destructive',
  'destructive-foreground',
  'success',
  'warning',
  'border',
  'input',
  'ring',
  'overlay',
  'navy',
  'sky',
  'lime',
  'pink',
  'sun',
  'cream',
] as const

export type ColorToken = (typeof COLOR_TOKENS)[number]
export type ColorSchemeName = 'light' | 'dark'

/** RGB channels, mirrored as CSS variables in src/global.css */
export const palette: Record<ColorSchemeName, Record<ColorToken, string>> = {
  light: {
    background: '250 247 242',
    foreground: '31 42 68',
    card: '255 255 255',
    'card-foreground': '31 42 68',
    muted: '240 236 228',
    'muted-foreground': '110 116 134',
    primary: '217 102 26',
    'primary-foreground': '255 255 255',
    secondary: '255 233 214',
    'secondary-foreground': '150 66 10',
    destructive: '214 69 65',
    'destructive-foreground': '255 255 255',
    success: '52 160 104',
    warning: '226 146 30',
    border: '234 228 218',
    input: '222 214 202',
    ring: '217 102 26',
    overlay: '31 42 68',
    navy: '31 42 68',
    sky: '125 190 240',
    lime: '164 214 94',
    pink: '244 143 177',
    sun: '255 204 77',
    cream: '255 243 222',
  },
  dark: {
    background: '20 24 36',
    foreground: '240 236 228',
    card: '30 36 52',
    'card-foreground': '240 236 228',
    muted: '40 47 66',
    'muted-foreground': '165 170 186',
    primary: '245 140 70',
    'primary-foreground': '40 18 4',
    secondary: '64 44 32',
    'secondary-foreground': '255 214 186',
    destructive: '255 112 106',
    'destructive-foreground': '45 10 10',
    success: '100 205 145',
    warning: '245 180 80',
    border: '50 58 78',
    input: '62 70 92',
    ring: '245 140 70',
    overlay: '0 0 0',
    navy: '190 200 230',
    sky: '105 165 220',
    lime: '140 190 80',
    pink: '220 120 155',
    sun: '235 190 80',
    cream: '70 58 44',
  },
}

export function toRgb(channels: string, alpha = 1) {
  const [r, g, b] = channels.split(' ')
  return alpha === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function getColors(scheme: ColorSchemeName) {
  return Object.fromEntries(
    COLOR_TOKENS.map((token) => [token, toRgb(palette[scheme][token])]),
  ) as Record<ColorToken, string>
}
