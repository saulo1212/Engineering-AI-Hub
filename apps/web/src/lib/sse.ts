import { type ChatStreamEvent, chatStreamEventSchema } from '@eah/contracts';

/**
 * Incremental Server-Sent Events parser for `fetch` streams (EventSource cannot POST).
 * Feed it decoded text chunks; it returns the complete, schema-valid events found.
 * Invalid frames are dropped rather than trusted.
 */
export class SseParser {
  private buffer = '';

  push(chunk: string): ChatStreamEvent[] {
    this.buffer += chunk.replace(/\r\n/g, '\n');
    const events: ChatStreamEvent[] = [];
    let separator = this.buffer.indexOf('\n\n');
    while (separator !== -1) {
      const frame = this.buffer.slice(0, separator);
      this.buffer = this.buffer.slice(separator + 2);
      const event = parseFrame(frame);
      if (event) events.push(event);
      separator = this.buffer.indexOf('\n\n');
    }
    return events;
  }
}

function parseFrame(frame: string): ChatStreamEvent | null {
  const data = frame
    .split('\n')
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trimStart())
    .join('\n');
  if (!data) return null;
  try {
    const parsed = chatStreamEventSchema.safeParse(JSON.parse(data));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
