// Ad network codes. Kept in one place so they're easy to change or turn off.
// Set NEXT_PUBLIC_ADS=off to disable every ad (for example in development).
export const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS !== "off";

export const AD_CODES = {
  // 160×300 display banner (iframe format).
  banner160x300: {
    key: "5b2cdf7b2ec7c12040cf8eff2ecbdc8d",
    src: "https://bauval.org/22/5b2cdf7b2ec7c12040cf8eff2ecbdc8d",
    width: 160,
    height: 300,
  },
  // Native banner: renders into its container div.
  native: {
    id: "88b828d620a06c11434dded74921a137",
    src: "https://bauval.org/21/88b828d620a06c11434dded74921a137",
  },
  // Direct link: a plain sponsored link, no script.
  directLink: "https://araplhn.org/4/69a691b312bc780d0793119b6ebeb0fa",
} as const;
