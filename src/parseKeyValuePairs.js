export default function parseKeyValuePairs(input) {
  const matches = [];
  let i = 0;

  while (i < input.length) {
    while ([' ', ','].includes(input[i])) i++;

    // Parse key
    const keyStart = i;
    while (i < input.length && input[i] !== ":") i++;
    const key = input.slice(keyStart, i).trim();

    // Skip colon and spaces
    while ([' ', ':'].includes(input[i])) i++;

    // Parse value
    let value;
    let valueStart = i;

    if (input[i] === '{') {
      let depth = 0;
      while (i < input.length) {
        if (input[i] === '{') depth++;
        if (input[i] === '}') depth--;
        i++;
        if (depth === 0) break;
      }
      value = input.slice(valueStart, i);
    } else {
      while (i < input.length && input[i] !== ',') i++;
      value = input.slice(valueStart, i).trim();
    }

    if (key) matches.push({ key, value });
  }

  return matches;
}
