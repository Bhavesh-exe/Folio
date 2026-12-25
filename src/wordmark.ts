// Condensed lettering and a two-row finish stripe based on Bhavesh's reference.
const glyphs = {
  B: "M0 2H34Q59 2 59 29V37Q59 53 47 57Q61 60 61 79V96Q61 126 35 126H0ZM24 21V49H29Q35 49 35 41V29Q35 21 29 21ZM24 68V104H30Q36 104 36 95V78Q36 68 30 68Z",
  H: "M0 2H25V46H36V2H61V126H36V70H25V126H0Z",
  A: "M0 126L12 2H54L66 126H42L40 100H26L24 126ZM27 86H38L33 23H32Z",
  V: "M0 2H24L32 86H33L41 2H65L48 126H17Z",
  E: "M0 2H50V26H25V50H49V74H25V102H51V126H0Z",
  S: "M60 37H35V30Q35 23 30 23Q24 23 24 30C24 46 61 58 61 87V94Q61 127 30 127Q0 127 0 95V79H25V97Q25 104 31 104Q36 104 36 97V91C36 71 0 62 0 34Q0 0 30 0Q60 0 60 33Z",
  O: "M0 33Q0 0 31 0Q61 0 61 33V94Q61 127 31 127Q0 127 0 94ZM25 31V96Q25 104 31 104Q36 104 36 96V31Q36 23 31 23Q25 23 25 31Z",
  N: "M0 2H26L37 61V2H61V126H36L24 64V126H0Z",
  I: "M0 2H24V126H0Z",
};
export function wordmark() {
  const letters = Array.from(
    "BHAVESHSONI",
    (key, i) =>
      `<path transform="translate(${[6, 75, 143, 209, 281, 338, 407, 510, 578, 649, 720][i]})" d="${glyphs[key as keyof typeof glyphs]}"/>`,
  ).join("");
  const checks = Array.from(
    { length: 32 },
    (_, i) =>
      `M${i * 23.4375} ${i % 2 ? 161 : 184.4375}h23.4375v23.4375h-23.4375Z`,
  ).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 750 208" fill="#1e2226" fill-rule="evenodd">${letters}<path d="${checks}"/></svg>`;
}
