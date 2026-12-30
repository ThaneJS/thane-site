const ANSWER =
  'Use less leaf than you think, two grams for a cup. Heat the water to eighty degrees, and pour it out after a minute. The same leaves give you a second cup.';

/** Gives an answer word by word, as a streamed response would */
export async function* streamAdvice(): AsyncGenerator<string> {
  for (const word of ANSWER.split(' ')) {
    await new Promise((resolve) => setTimeout(resolve, 80));
    yield `${word} `;
  }
}
