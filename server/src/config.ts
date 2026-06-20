import dotenv from 'dotenv'; import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const isVercel = !!process.env.VERCEL;
const dataDir = isVercel ? '/tmp' : path.resolve(__dirname, '../data');

export const config = {
  port: parseInt(process.env.PORT || '3002', 10),
  database: { filename: path.join(dataDir, 'health.sqlite3') },
  llm: {
    apiKey: process.env.LLM_API_KEY || '',
    apiUrl: process.env.LLM_API_URL || 'https://api.deepseek.com/v1/chat/completions',
    model: process.env.LLM_MODEL || 'deepseek-chat',
  },
};
