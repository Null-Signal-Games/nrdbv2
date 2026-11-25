// A quoted phrase, optionally preceded by a literal field/operator prefix
// (e.g. x:"end the run", s!"virus"). Group 1 is the prefix when present (the quote is
// part of literal NRDB syntax); when absent the quote is a bare title/text phrase.
// Group 2 is the quoted value.
export const RE_QUOTED_TERM = /([A-Za-z_]+(?:<=|>=|[:!<>]))?"([^"]+)"/g;

// A parenthesized group containing a quoted phrase, optionally negated:
// (x:"tag" or x:"damage"), !(x:"tag" or x:"damage").
export const RE_QUOTED_GROUP = /!?\([^()]*"[^"]+"[^()]*\)/g;

const PUNCTUATION = '[,.;!?]+';
export const RE_TRAILING_PUNCTUATION = new RegExp(`${PUNCTUATION}$`);

export const RE_NUMBER = /^\d+$/;
export const RE_OPERATOR = /^(?:[<>]=?|=)$/;
export const RE_COMPARISON = /^([<>]=?|=)(\d+)$/;
