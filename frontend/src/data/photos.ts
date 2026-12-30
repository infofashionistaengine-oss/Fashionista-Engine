/**
 * SAMPLE photos and video for client review (free Unsplash and Pexels licences, sources in PHOTO-CREDITS.md).
 *
 * To change one: put the new file in public/photos under the same name, then update its `alt`.
 * `focus` is the point that stays in view when the photo is cropped: "left% top%".
 */
export type Photo = { src: string; alt: string; focus?: string };

const photo = (file: string, alt: string, focus?: string): Photo => ({ src: `/photos/${file}.jpg`, alt, focus });

/**
 * The film on the first hero slide: full width, no text on it.
 * `wide` is for laptops (about 2:1), `small` is upright for phones (about 2:3). Each poster is that film's first frame;
 * it shows until the film plays, and instead of it when motion is turned off.
 */
export const heroFilm = {
  wide: "/video/hero.mp4", small: "/video/hero-small.mp4", seconds: 12,
  poster: { src: "/video/hero-poster.jpg", alt: "Man in a white T-shirt in front of a graffiti wall", focus: "50% 10%" } as Photo,
  smallPoster: { src: "/video/hero-small-poster.jpg", alt: "Man in a white T-shirt in front of a graffiti wall" } as Photo,
};

export const photos = {
  heroOversized: photo("hero-oversized", "Two friends in loose white printed T-shirts", "50% 25%"),
  heroCrew: photo("hero-crew", "A big group in matching purple tops cheering on a beach", "50% 60%"),
  heroCouple: photo("hero-couple", "Smiling couple in matching mustard yellow", "72% 25%"),
  heroDesi: photo("hero-desi", "Woman in a boldly printed T-shirt beside a yellow vehicle", "50% 32%"),

  storyTapri: photo("story-tapri", "Tea being poured at a roadside stall"),
  storyOversized: photo("story-oversized", "Back print on a loose grey T-shirt, in front of graffiti", "55% 50%"),
  storyKids: photo("story-kids", "Laughing girl on a swing in a printed white T-shirt", "50% 22%"),
  storyCrew: photo("story-crew", "Five friends in printed white T-shirts", "50% 40%"),

  look1: photo("look-1", "Man in a plain white T-shirt"),
  look2: photo("look-2", "Woman in a teal printed T-shirt and blue jeans"),
  look3: photo("look-3", "Man in a white T-shirt, black trousers and sunglasses"),
  look4: photo("look-4", "Woman in a yellow printed T-shirt and dark skirt by the water"),
  look5: photo("look-5", "Man in a black T-shirt and beige trousers"),
  look6: photo("look-6", "Woman in a charcoal T-shirt beside a brick wall"),
  look7: photo("look-7", "Woman in a green T-shirt by a lake"),
  look8: photo("look-8", "Man in a grey T-shirt outdoors"),

  trendSlogan: photo("trend-slogan", "White T-shirt with a big typed slogan on the back", "52% 50%"),
  trendKids: photo("trend-kids", "Smiling boy in a blue printed T-shirt", "50% 40%"),
  trendMatch: photo("trend-match", "Batter ready to play in a night cricket match", "50% 50%"),

  collectionDesi: photo("collection-desi", "White T-shirt with a colourful illustrated portrait", "50% 62%"),
  collectionCode: photo("collection-code", "Man in a printed T-shirt holding a coffee", "50% 40%"),
  collectionGully: photo("collection-gully", "Friends playing cricket on a city street", "50% 72%"),
  collectionPahadi: photo("collection-pahadi", "Hiker looking up at snowy mountains", "60% 50%"),
} satisfies Record<string, Photo>;
