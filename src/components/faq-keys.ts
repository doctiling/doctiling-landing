// Shared by the client FAQ section and the server-rendered FAQPage JSON-LD —
// must stay outside any 'use client' module so the server sees a real array.
// The number-one objection opens the list: how this differs from a general AI chat.
export const FAQ_KEYS = [
  'grounded',
  'what',
  'dms',
  'rag',
  'privacy',
  'free',
  'pricing',
  'queries',
  'unusedAi',
  'billing',
  'mcp',
  'app',
  'langs',
] as const;
