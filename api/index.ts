import { createApp } from '../server/src/app';

let app: ReturnType<typeof createApp> | null = null;

async function getApp() {
  if (!app) app = createApp();
  return app;
}

export default async function handler(req: unknown, res: unknown) {
  const expressApp = await getApp();
  return new Promise<void>((resolve, reject) => {
    expressApp(req, res, (err: Error) => {
      if (err) reject(err); else resolve();
    });
  });
}
