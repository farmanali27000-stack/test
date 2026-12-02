// Price multiplier for each henna type (1 = the design's base price).
// These are placeholder values: change them to match the artist's real prices.
export const HENNA_MULTIPLIERS = {
  natural: 1,
  black: 1.25,
  jagua: 1.5,
  glitter: 1.3,
};

// The valid henna types, taken from the list above so there is only one place to edit
export const HENNA_TYPES = Object.keys(HENNA_MULTIPLIERS);

// Works out the estimated price for a design and a henna type
export const calculateEstimate = (basePrice, hennaType) => {
  const multiplier = HENNA_MULTIPLIERS[hennaType];
  if (multiplier === undefined) {
    throw new Error(`Unknown henna type: ${hennaType}`);
  }

  // Round to 2 decimals, because computers store decimals slightly inexactly
  const estimatedPrice = Math.round(basePrice * multiplier * 100) / 100;

  return { basePrice, hennaType, multiplier, estimatedPrice };
};
