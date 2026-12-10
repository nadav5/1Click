import { describe, expect, it } from 'vitest';
import { loadConfig, digits } from '../src/config.js';

describe('config', () => {
  it('applies defaults', () => {
    const c = loadConfig({});
    expect(c.WHATSAPP_MODE).toBe('self');
    expect(c.RATE_LIMIT_PER_MINUTE).toBe(20);
    expect(c.CLAUDE_CODE_REQUIRE_CONFIRM).toBe(true);
    expect(c.AUTO_APPROVE_RECIPIENTS).toEqual([]);
  });
  it('parses lists, bools and ints', () => {
    const c = loadConfig({ AUTO_APPROVE_RECIPIENTS: ' a, b ,', CLAUDE_CODE_REQUIRE_CONFIRM: 'false', RATE_LIMIT_PER_MINUTE: '5' });
    expect(c.AUTO_APPROVE_RECIPIENTS).toEqual(['a', 'b']);
    expect(c.CLAUDE_CODE_REQUIRE_CONFIRM).toBe(false);
    expect(c.RATE_LIMIT_PER_MINUTE).toBe(5);
  });
  it('rejects bad mode', () => {
    expect(() => loadConfig({ WHATSAPP_MODE: 'x' })).toThrow(/Invalid configuration/);
  });
  it('digits strips non-digits', () => {
    expect(digits('+972-50 123')).toBe('97250123');
  });
});
