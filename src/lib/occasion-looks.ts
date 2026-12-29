// The special look of the catalog when one occasion is picked (a banner with its own colors and decorations).
// An occasion is matched by words in its name, so a renamed occasion keeps its look. Occasions that match
// nothing here (and "All arrangements") use the plain heading.
// `shape` is a small decoration drawn in a 24 x 24 box. `calm` looks stay still and use fewer decorations.
const heart = 'M12 21C5 15.5 2 12 2 8.5A5 5 0 0 1 12 6a5 5 0 0 1 10 2.500C22 12 19 15.500 12 21Z'
const petal = 'M12 2c5 3 6 9 0 11-6-2-5-8 0-11Zm0 11c2 5-1 8-6 8 0-5 2-7 6-8Zm0 0c4 1 6 3 6 8-5 0-8-3-6-8Z'
const cap = 'M12 4 1 9l11 5 9-4.100V16h2V9L12 4ZM5 13v4c2 3 12 3 14 0v-4l-7 3.200L5 13Z'
const candle = 'M12 2c3 3 3 6 0 7-3-1-3-4 0-7ZM8 11h8v11H8z'
const star = 'm12 2 2.6 6.8 7.4.4-5.8 4.600 2 7.200-6.200-4.100-6.200 4.100 2-7.200L2 9.200l7.400-.4L12 2Z'
const leaf = 'M4 20C4 10 10 3 21 3c0 11-6 17-17 17Z'
const ring = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z'
const balloon = 'M12 2a6.500 6.500 0 0 0-6.500 6.500c0 4 3 7.500 6.500 8.500 3.500-1 6.500-4.500 6.500-8.500A6.500 6.500 0 0 0 12 2Zm-1 16.500h2l1 3h-4l1-3Z'

export type OccasionLook = {
  shape: string
  band: string
  decor: string
  eyebrow: string
  title: string
  text: string
  tagline: string
  calm?: boolean
}

export const looks = {
  valentines: { shape: heart, band: 'bg-[linear-gradient(160deg,#8a1648,#c2255c)]', decor: 'text-[#ffc2d6]/70', eyebrow: 'text-[#ffc2d6]', title: 'text-white', text: 'text-white', tagline: 'Roses, hearts and sweet surprises for the one you love.' },
  mothers: { shape: petal, band: 'bg-[linear-gradient(160deg,#fbd5e5,#fdeee4)]', decor: 'text-[#d9548a]/45', eyebrow: 'text-[#8a1648]', title: 'text-ink', text: 'text-[#5c5358]', tagline: 'Show Mom some love with fresh, hand-tied blooms.' },
  graduation: { shape: cap, band: 'bg-[linear-gradient(160deg,#14264a,#243f73)]', decor: 'text-[#f6c453]/70', eyebrow: 'text-[#f6c453]', title: 'text-white', text: 'text-white', tagline: 'Bright, proud bouquets for the big day.' },
  sympathy: { shape: leaf, band: 'bg-[linear-gradient(180deg,#eef2f1,#dce7e5)]', decor: 'text-[#256a63]/20', eyebrow: 'text-[#256a63]', title: 'text-ink', text: 'text-[#4d5654]', tagline: 'Gentle flowers to share comfort and remembrance.', calm: true },
  undas: { shape: candle, band: 'bg-[linear-gradient(180deg,#1d1a2b,#3a3350)]', decor: 'text-[#f4b860]/65', eyebrow: 'text-[#f4b860]', title: 'text-white', text: 'text-white/90', tagline: 'Flowers and candlelight to remember loved ones.', calm: true },
  wedding: { shape: ring, band: 'bg-[linear-gradient(160deg,#fffaf0,#f6e7cf)]', decor: 'text-[#b8893a]/45', eyebrow: 'text-[#8a6420]', title: 'text-ink', text: 'text-[#5c5358]', tagline: 'Elegant blooms for a day to remember.' },
  birthday: { shape: balloon, band: 'bg-[linear-gradient(135deg,#ffd6e7,#fff0b8)]', decor: 'text-[#e0457f]/45', eyebrow: 'text-[#8a1648]', title: 'text-ink', text: 'text-[#5c5358]', tagline: 'Cheerful bouquets to make their day.' },
  anniversary: { shape: heart, band: 'bg-[linear-gradient(160deg,#f3d1c8,#f9e5de)]', decor: 'text-[#b76e79]/50', eyebrow: 'text-[#8a3b4a]', title: 'text-ink', text: 'text-[#5c5358]', tagline: 'Flowers for every year together.' },
  christmas: { shape: star, band: 'bg-[linear-gradient(160deg,#256a63,#2f847c)]', decor: 'text-[#f6c453]/70', eyebrow: 'text-[#f6c453]', title: 'text-white', text: 'text-white', tagline: 'Festive arrangements for the season.' },
  opening: { shape: star, band: 'bg-[linear-gradient(160deg,#3a1d4f,#6b2d73)]', decor: 'text-[#f6c453]/65', eyebrow: 'text-[#f6c453]', title: 'text-white', text: 'text-white', tagline: 'Congratulatory flowers for new beginnings.' },
} satisfies Record<string, OccasionLook>

// The first match wins, so "Mother's Day" and "Valentine's Day" never fall through to a looser word.
const rules: [RegExp, keyof typeof looks][] = [
  [/valentin/, 'valentines'],
  [/mother|\bmom\b|\bmama\b/, 'mothers'],
  [/graduat/, 'graduation'],
  [/sympath|funeral|condolence|wake|burial|memorial/, 'sympathy'],
  [/undas|all saints|all souls/, 'undas'],
  [/wedding|bridal|bride/, 'wedding'],
  [/birthday|bday/, 'birthday'],
  [/anniversar/, 'anniversary'],
  [/christmas|noche buena/, 'christmas'],
  [/inaugur|ribbon|opening|grand/, 'opening'],
]

export function lookFor(occasionName: string): OccasionLook | undefined {
  const name = occasionName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const hit = rules.find(([re]) => re.test(name))
  return hit ? looks[hit[1]] : undefined
}
