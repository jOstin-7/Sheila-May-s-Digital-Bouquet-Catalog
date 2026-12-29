// The looks the admin can pick for the seasonal section. The keys must match THEMES in server/routes-seasonal.js.
// `shape` is a small decoration drawn in a 24 x 24 box.
const heart = 'M12 21C5 15.5 2 12 2 8.5A5 5 0 0 1 12 6a5 5 0 0 1 10 2.500C22 12 19 15.500 12 21Z'
const petal = 'M12 2c5 3 6 9 0 11-6-2-5-8 0-11Zm0 11c2 5-1 8-6 8 0-5 2-7 6-8Zm0 0c4 1 6 3 6 8-5 0-8-3-6-8Z'
const cap = 'M12 4 1 9l11 5 9-4.100V16h2V9L12 4ZM5 13v4c2 3 12 3 14 0v-4l-7 3.200L5 13Z'
const candle = 'M12 2c3 3 3 6 0 7-3-1-3-4 0-7ZM8 11h8v11H8z'
const star = 'm12 2 2.6 6.8 7.4.4-5.8 4.600 2 7.200-6.200-4.100-6.200 4.100 2-7.200L2 9.200l7.400-.4L12 2Z'

export const themes = {
  valentines: { label: "Valentine's (red and pink)", shape: heart, band: 'bg-[linear-gradient(160deg,#8a1648,#c2255c)]', decor: 'text-[#ffc2d6]/70', eyebrow: 'text-[#ffc2d6]', title: 'text-white', text: 'text-white/90', button: 'bg-white text-[#8a1648] hover:bg-blush' },
  'mothers-day': { label: "Mother's Day (soft pink)", shape: petal, band: 'bg-[linear-gradient(160deg,#fbd5e5,#fdeee4)]', decor: 'text-[#d9548a]/45', eyebrow: 'text-[#8a1648]', title: 'text-ink', text: 'text-[#5c5358]', button: 'bg-magenta text-white hover:bg-magenta-dark' },
  graduation: { label: 'Graduation (navy and gold)', shape: cap, band: 'bg-[linear-gradient(160deg,#14264a,#243f73)]', decor: 'text-[#f6c453]/70', eyebrow: 'text-[#f6c453]', title: 'text-white', text: 'text-white/90', button: 'bg-[#f6c453] text-[#14264a] hover:bg-[#ffd779]' },
  undas: { label: 'Undas (candlelight)', shape: candle, band: 'bg-[linear-gradient(180deg,#1d1a2b,#3a3350)]', decor: 'text-[#f4b860]/65', eyebrow: 'text-[#f4b860]', title: 'text-white', text: 'text-white/85', button: 'bg-[#f4b860] text-[#1d1a2b] hover:bg-[#ffcd85]' },
  christmas: { label: 'Christmas (green and gold)', shape: star, band: 'bg-[linear-gradient(160deg,#3f6456,#4c7f6b)]', decor: 'text-[#f6c453]/70', eyebrow: 'text-[#f6c453]', title: 'text-white', text: 'text-white/90', button: 'bg-[#b42318] text-white hover:bg-[#8f1c13]' },
  classic: { label: 'Classic (shop colors)', shape: petal, band: 'bg-leaf-tint', decor: 'text-leaf-dark/30', eyebrow: 'text-leaf-dark', title: 'text-ink', text: 'text-stone', button: 'bg-leaf text-white hover:bg-leaf-dark' },
}

export type ThemeKey = keyof typeof themes
