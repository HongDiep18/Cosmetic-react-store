import apiClient from '../../../lib/axios';

export type ChatMessage = { role: 'user' | 'assistant' | 'system'; content: string };

export async function chatWithBot(message: string, history: ChatMessage[] = []) {
  const res = await apiClient.post('/api/chat', { message, history, topK: 5 });
  return res.data as { reply: string; contextUsed: boolean; matches: any[] };
}
