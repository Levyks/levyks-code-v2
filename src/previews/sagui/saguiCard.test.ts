import { expect, it } from 'vitest';
import { parseHexColor } from './saguiCard';

it('reads colors however the build writes them', () => {
  expect(parseHexColor('#ffffff')).toBe(0xffffff);
  expect(parseHexColor('#fff')).toBe(0xffffff);
  expect(parseHexColor('#25a')).toBe(0x2255aa);
});
