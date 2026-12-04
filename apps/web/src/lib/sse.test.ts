import { describe, expect, it } from 'vitest';
import { SseParser } from './sse';

describe('SseParser', () => {
  it('parses events split across chunks', () => {
    const parser = new SseParser();
    expect(parser.push('event: message.delta\ndata: {"type":"message.del')).toEqual([]);
    expect(parser.push('ta","delta":"Olá"}\n\n')).toEqual([
      { type: 'message.delta', delta: 'Olá' },
    ]);
  });

  it('parses several events in one chunk and handles CRLF', () => {
    const parser = new SseParser();
    const events = parser.push(
      'data: {"type":"message.started","messageId":"m1","mode":"demo"}\r\n\r\ndata: {"type":"message.completed","messageId":"m1"}\n\n',
    );
    expect(events.map((event) => event.type)).toEqual(['message.started', 'message.completed']);
  });

  it('drops malformed or unknown frames', () => {
    const parser = new SseParser();
    expect(parser.push('data: not json\n\ndata: {"type":"unknown"}\n\n: comment\n\n')).toEqual([]);
  });
});
