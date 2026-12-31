// Jeux PlayStation absents de Steam : leurs images viennent du PlayStation Store.
// nom simplifié -> [affiche carrée, grande image sans titre]
const PS = "https://image.api.playstation.com/vulcan/";
export const EXCLUSIVES = {
  "astro bot": ["ap/rnd/202407/0200/aac40cfde55b67abf081d5d9ebcc5e3e08aaa65a4c99424e.jpg", "ap/rnd/202406/0500/80ecf657918558eeef8da3ee4cef326e4517d34e6c69d950.jpg"],
  "grand theft auto vi": ["ap/rnd/202606/1818/4a35c9a8490c69fe89af0f52d4ac0249b230b4fdb12e8469.jpg", "ap/rnd/202606/1818/1c8e3e304f0bad2d99ffed828ad460ebe5949608cb82a5dd.png"],
  "infamous second son": ["img/rnd/202010/2122/LbSCli0LHy5Ou5yRfts6X7UB.png"],
  "killzone shadow fall": ["img/rnd/202010/2621/cBWCffDUzaOfvFVyzm7p5B9v.png"],
  knack: ["img/rnd/202010/2621/rNVmY7Q6ZUSzqofNQnJOD8y6.png"],
  "ratchet clank": ["img/rnd/202011/0204/g7QavKoff0uAngWn4Hiytel9.png"],
  "uncharted nathan drake collection": ["img/rnd/202011/1101/cwFvuL4cP19wm2P5iOhutdM9.jpg", "img/rnd/202011/1101/6JXslFDceEZUjTfwEamrXFTJ.png"],
};
export const psImage = (path) => (path ? PS + path : null);
