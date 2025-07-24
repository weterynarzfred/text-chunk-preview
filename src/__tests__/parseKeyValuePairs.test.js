import parseKeyValuePairs from '../parseKeyValuePairs';

describe('parseKeyValuePairs', () => {
  test('parses simple key-value pairs', () => {
    const input = 'key1: value1, key2: value2';
    const result = parseKeyValuePairs(input);
    expect(result).toEqual([
      { key: 'key1', value: 'value1' },
      { key: 'key2', value: 'value2' },
    ]);
  });

  test('trims extra spaces and commas around keys and values', () => {
    const input = ', key1  :  value1  ,  key2 :   value2 ,,, ';
    const result = parseKeyValuePairs(input);
    expect(result).toEqual([
      { key: 'key1', value: 'value1' },
      { key: 'key2', value: 'value2' },
    ]);
  });

  test('parses nested braces in values', () => {
    const input = 'key1: {a: {b: c, d: e}}, key2: value2';
    const result = parseKeyValuePairs(input);
    expect(result).toEqual([
      { key: 'key1', value: '{a: {b: c, d: e}}' },
      { key: 'key2', value: 'value2' },
    ]);
  });

  test('returns empty array on empty input', () => {
    const result = parseKeyValuePairs('');
    expect(result).toEqual([]);
  });

  test('handles empty keys and values', () => {
    const input = ' : value, key1: , key2:';
    const result = parseKeyValuePairs(input);
    expect(result).toEqual([
      { key: 'key1', value: '' },
      { key: 'key2', value: '' },
    ]);
  });

  test('handles malformed values', () => {
    const input = 'key: {{{{, another: val';
    const result = parseKeyValuePairs(input);
    expect(result).toEqual([
      { key: 'key', value: '{{{{, another: val' },
    ]);
  });
});
