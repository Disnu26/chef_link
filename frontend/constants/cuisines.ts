export const CUISINE_TYPES = [
  'South Indian',
  'Chettinad',
  'Biryani',
  'Tiffin',
  'Sweets',
  'Continental',
  'Bakes',
  'North Indian',
  'Chinese',
  'Tandoor',
] as const;

export type CuisineType = typeof CUISINE_TYPES[number];

export const SKILL_TAGS = [
  'Knife Skills',
  'Stock and Sauces',
  'Pastry and Baking',
  'South Indian',
  'North Indian',
  'Chinese',
  'Continental',
  'Tandoor',
  'Biryani',
  'Fermentation',
  'Menu Planning',
  'Kitchen Management',
  'HACCP',
  'Food Costing',
] as const;

export type SkillTag = typeof SKILL_TAGS[number];

export const REVIEW_TAGS = [
  'Tasty',
  'Punctual',
  'Hygienic',
  'Professional',
  'Generous Portions',
] as const;

export type ReviewTag = typeof REVIEW_TAGS[number];
