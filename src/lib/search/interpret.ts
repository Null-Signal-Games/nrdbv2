import { assembleExpression } from './assemble';
import type { TokenIntentMatch } from './numeric';
import { recognize } from './recognize';
import { tokenize } from './tokenize';

export interface Interpretation {
	input: string;
	expression: string;
	matches: TokenIntentMatch[];
}

export function interpret(input: string): Interpretation {
	const tokens = tokenize(input);
	const matches = recognize(tokens);
	const expression = assembleExpression(matches.map(({ intent }) => intent));
	return { input, expression, matches };
}
