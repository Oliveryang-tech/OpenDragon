/**
 * OpenDragon Chat API
 * Supports streaming conversation
 */

import { NextRequest, NextResponse } from 'next/server';
import { createAgent } from '@/lib/agent';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Sanitize string by removing control characters
 * Preserves Chinese characters and other valid Unicode
 */
function sanitizeString(str: string): string {
  // Remove only control characters, keep Chinese and other valid Unicode
  return str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
}

/**
 * Recursively sanitize all strings in an object
 */
function sanitizeValue(value: unknown): unknown {
  if (typeof value === 'string') {
    return sanitizeString(value);
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object') {
    const sanitized: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      sanitized[key] = sanitizeValue(val);
    }
    return sanitized;
  }
  return value;
}

/**
 * Safe JSON.stringify that handles circular references and control characters
 */
function safeStringify(obj: unknown, space?: string | number): string {
  try {
    return JSON.stringify(obj, null, space);
  } catch (error) {
    console.error('JSON.stringify error:', error);

    // Handle circular references
    const cache = new Set();
    return JSON.stringify(obj, (key, value) => {
      if (typeof value === 'object' && value !== null) {
        if (cache.has(value)) {
          return '[Circular]';
        }
        cache.add(value);
      }

      // Sanitize strings
      if (typeof value === 'string') {
        return sanitizeString(value);
      }

      return value;
    }, space);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const message = body.message;

    if (!message) {
      return NextResponse.json(
        { success: false, error: 'Message is required' },
        { status: 400 }
      );
    }

    // Sanitize user input (preserve Chinese, remove control chars)
    const sanitizedMessage = typeof message === 'string'
      ? sanitizeString(message)
      : 'Invalid message';

    // Create Agent instance
    const agent = createAgent();

    // Create TransformStream for streaming response
    const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
    const writer = writable.getWriter();

    // Process stream asynchronously
    (async () => {
      try {
        for await (const event of agent.processStream(sanitizedMessage)) {
          try {
            // Sanitize entire event recursively
            const sanitizedEvent = sanitizeValue(event);
            const data = safeStringify(sanitizedEvent);

            // Use Buffer instead of TextEncoder for better reliability
            const chunk = `data: ${data}\n\n`;
            await writer.write(Buffer.from(chunk, 'utf-8'));
          } catch (writeError) {
            console.error('Error writing event:', writeError);
            throw writeError;
          }
        }
      } catch (error) {
        console.error('Stream processing error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        const sanitizedError = sanitizeString(errorMessage);

        try {
          const errorChunk = `data: ${safeStringify({ type: 'error', error: sanitizedError || 'AI request failed' })}\n\n`;
          await writer.write(Buffer.from(errorChunk, 'utf-8'));
        } catch (e) {
          console.error('Failed to write error:', e);
        }
      } finally {
        await writer.close();
      }
    })();

    // Return SSE response
    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
