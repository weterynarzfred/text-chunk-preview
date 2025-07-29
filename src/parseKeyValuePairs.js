/**
 * Parses key-value pairs from a prompt-like string.
 * Supports values wrapped in `{}` with nested braces.
 * Example: "Steps: 20, Sampler: Euler a, Options: {foo: bar, baz: {x: 1}}"
 * @param {string} input - The raw key-value string.
 * @returns {Array<{key: string, value: string}>}
 */
export default function parseKeyValuePairs(input) {
  const pairs = [];
  let i = 0;

  while (i < input.length) {
    // Skip separators
    while (i < input.length && (input[i] === ' ' || input[i] === ',')) i++;

    // Parse key
    const keyStart = i;
    while (i < input.length && input[i] !== ':') i++;
    const key = input.slice(keyStart, i).trim();

    // Skip colon and spaces
    while (i < input.length && (input[i] === ':' || input[i] === ' ')) i++;

    // Parse value
    let value = '';
    if (input[i] === '{') {
      let depth = 0;
      const valueStart = i;
      while (i < input.length) {
        if (input[i] === '{') depth++;
        if (input[i] === '}') depth--;
        i++;
        if (depth === 0) break;
      }
      value = input.slice(valueStart, i).trim();
    } else if (input[i] === '"') {
      const valueStart = i;
      while (i < input.length) {
        i++;
        if (input[i] === '"') {
          i++;
          break;
        }
      }
      value = input.slice(valueStart + 1, i - 1).trim();
    } else {
      const valueStart = i;
      while (i < input.length && input[i] !== ',') i++;
      value = input.slice(valueStart, i).trim();
    }

    if (key) pairs.push({ key, value });
  }

  return pairs;
}
