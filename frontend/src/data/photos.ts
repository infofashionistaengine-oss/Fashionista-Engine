/**
 * SAMPLE photos and video for client review (free Unsplash and Pexels licences, sources in PHOTO-CREDITS.md).
 *
 * To change one: put the new file in public/photos under the same name, then update its `alt`.
 * `focus` is the point that stays in view when the photo is cropped: "left% top%".
 */
export type Photo = { src: string; alt: string; focus?: string; /** shown in black and white */ mono?: boolean };

const photo = (file: string, alt: string, focus?: string): Photo => ({ src: `/photos/${file}.jpg`, alt, focus, mono: true });
const art = (file: string, alt: string, focus?: string): Photo => ({ src: `/art/${file}.jpg`, alt, focus });

/** Cut out of the design picture the client sent, so they are small. Replace them with the original photos under the same names. */
export const artwork = {
  hero: art("hero", "Man in sunglasses and a black T-shirt with a painted F, walking through a concrete hall with red cloth", "18% 0%"),
  graphic: art("drop-graphic", "Man in a white T-shirt with a mountain and red sun print", "50% 0%"),
  women: art("drop-women", "Woman in a black T-shirt with red flowers", "50% 0%"),
  oversized: art("drop-oversized", "Man in a cap and a plain red oversized T-shirt", "50% 0%"),
  couple: art("drop-couple", "Man and woman in white T-shirts with red outline hearts", "50% 0%"),
  studio: art("studio", "White T-shirt with an F on a mannequin, thread spools, and a design screen", "50% 50%"),
  urban: art("campaign-urban", "Man in a cap and black T-shirt beside a concrete wall", "50% 0%"),
  runway: art("campaign-runway", "Woman in sunglasses and a black T-shirt against red", "50% 0%"),
  classics: art("campaign-classics", "Man in a cap and a white T-shirt with a line-drawn face", "50% 0%"),
  story: art("story", "Person walking down a concrete hall towards the light, past a glowing F", "50% 50%"),
} satisfies Record<string, Photo>;

/** Short film on the lookbook page, 12 seconds, no sound */
export const lookFilm = { src: "/video/look.mp4", small: "/video/hero-small2.mp4", poster: "/video/look-poster.jpg" };

export const photos = {
  heroIdea: photo("hero-idea", "Two friends in printed T-shirts and sunglasses beside a painted wall", "50% 30%"),
  heroOversized: photo("hero-oversized", "Two friends in loose white printed T-shirts", "50% 25%"),

  storyOversized: photo("story-oversized", "Back print on a loose grey T-shirt, in front of graffiti", "55% 50%"),
  storyCrew: photo("story-crew", "Five friends in printed white T-shirts", "50% 40%"),

  look1: photo("look-1", "Man in a plain white T-shirt"),
  look2: photo("look-2", "Woman in a teal printed T-shirt and blue jeans"),
  look3: photo("look-3", "Man in a white T-shirt, black trousers and sunglasses"),
  look5: photo("look-5", "Man in a black T-shirt and beige trousers"),
  look6: photo("look-6", "Woman in a charcoal T-shirt beside a brick wall"),
  look8: photo("look-8", "Man in a grey T-shirt outdoors"),

  trendSlogan: photo("trend-slogan", "White T-shirt with a big typed slogan on the back", "52% 50%"),
} satisfies Record<string, Photo>;
