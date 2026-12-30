const answer = 'The ship was built around 820, buried in 834 and dug out on a farm in 1904.';

/** Gives a word at a time, as a reply that is streamed does */
export async function* askTheGuide(): AsyncGenerator<string> {
  for (const word of answer.split(' ')) {
    await new Promise((resolve) => setTimeout(resolve, 120));
    yield `${word} `;
  }
}
