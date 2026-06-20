import { Router, Request, Response } from 'express'; import { v4 as uuidv4 } from 'uuid';
import { run, get, all } from '../db/connection'; import { aiCoach } from '../services/aiCoach';

const router = Router();
const now = () => new Date().toISOString();

// --- Profile ---
router.get('/profile', (_req, res) => { res.json({ data: get('SELECT * FROM user_profile LIMIT 1') }); });
router.post('/profile', (req, res) => {
  const { goal, daily_calories, height, target_weight, identity, age, gender } = req.body;
  const existing = get('SELECT id FROM user_profile LIMIT 1');
  if (existing) run('UPDATE user_profile SET goal=?,daily_calories=?,height=?,target_weight=?,identity=?,age=?,gender=? WHERE id=?', [goal,daily_calories,height,target_weight,identity||'',age||null,gender||'',existing.id]);
  else run('INSERT INTO user_profile (id,goal,daily_calories,height,target_weight,identity,age,gender,created_at) VALUES (?,?,?,?,?,?,?,?,?)', [uuidv4(),goal,daily_calories,height,target_weight,identity||'',age||null,gender||'',now()]);
  res.json({ data: get('SELECT * FROM user_profile LIMIT 1') });
});

// --- Body Records (含睡眠) ---
router.get('/records', (req, res) => {
  const limit = parseInt(req.query.limit as string) || 30;
  res.json({ data: all('SELECT * FROM body_records ORDER BY date DESC LIMIT ?', [limit]).map(r=>({...r,metrics:parseJSON(r.metrics as string)})) });
});
router.post('/records', (req, res) => {
  const { date, weight, height, sleep_hours, metrics, note } = req.body;
  const id = uuidv4();
  run('INSERT INTO body_records (id,date,weight,height,sleep_hours,metrics,note,created_at) VALUES (?,?,?,?,?,?,?,?)', [id,date,weight||null,height||null,sleep_hours||null,JSON.stringify(metrics||{}),note||null,now()]);
  res.status(201).json({ data: get('SELECT * FROM body_records WHERE id=?', [id]) });
});
router.delete('/records/:id', (req, res) => { run('DELETE FROM body_records WHERE id=?', [req.params.id]); res.json({ success: true }); });

// --- Custom Metrics ---
router.get('/metrics', (_req, res) => { res.json({ data: all('SELECT * FROM custom_metrics ORDER BY created_at') }); });
router.post('/metrics', (req, res) => {
  const { name, unit, type } = req.body; const id = uuidv4();
  run('INSERT INTO custom_metrics (id,name,unit,type,created_at) VALUES (?,?,?,?,?)', [id,name,unit,type||'number',now()]);
  res.status(201).json({ data: get('SELECT * FROM custom_metrics WHERE id=?', [id]) });
});
router.delete('/metrics/:id', (req, res) => { run('DELETE FROM custom_metrics WHERE id=?', [req.params.id]); res.json({ success: true }); });

// --- Food Library ---
router.get('/foods', (req, res) => {
  const cat = req.query.category as string; const search = req.query.search as string;
  let sql = 'SELECT * FROM food_library'; const p: unknown[] = [];
  if (cat) { sql += ' WHERE category=?'; p.push(cat); }
  if (search) { sql += (cat?' AND':' WHERE')+' name LIKE ?'; p.push(`%${search}%`); }
  sql += ' ORDER BY category, name';
  res.json({ data: all(sql, p) });
});
router.get('/foods/categories', (_req, res) => { res.json({ data: all('SELECT DISTINCT category FROM food_library ORDER BY category') }); });

// --- Knowledge Cards ---
router.get('/knowledge', (req, res) => {
  const cat = req.query.category as string;
  const sql = cat ? 'SELECT * FROM knowledge_cards WHERE category=? ORDER BY created_at DESC' : 'SELECT * FROM knowledge_cards ORDER BY created_at DESC';
  const rows = all(sql, cat ? [cat] : []);
  const favs = all('SELECT card_id FROM knowledge_favorites').map(r=>r.card_id);
  res.json({ data: rows.map(r=>({...r, favorited: favs.includes(r.id)})) });
});
router.post('/knowledge/favorite', (req, res) => {
  const { card_id } = req.body;
  const existing = get('SELECT id FROM knowledge_favorites WHERE card_id=?', [card_id]);
  if (existing) { run('DELETE FROM knowledge_favorites WHERE card_id=?', [card_id]); res.json({ data: { favorited: false } }); }
  else { run('INSERT INTO knowledge_favorites (id,card_id,created_at) VALUES (?,?,?)', [uuidv4(),card_id,now()]); res.json({ data: { favorited: true } }); }
});
router.get('/knowledge/favorites', (_req, res) => {
  const rows = all('SELECT k.* FROM knowledge_cards k INNER JOIN knowledge_favorites f ON k.id=f.card_id ORDER BY f.created_at DESC');
  res.json({ data: rows });
});

// --- AI Coach ---
router.post('/ai/chat', async (req, res) => {
  const { message } = req.body;
  if (!message) { res.status(400).json({ error: '请输入内容' }); return; }
  run('INSERT INTO ai_conversations (id,role,content,extra,created_at) VALUES (?,?,?,?,?)', [uuidv4(),'user',message,null,now()]);
  try {
    const result = await aiCoach.chat(message);
    run('INSERT INTO ai_conversations (id,role,content,extra,created_at) VALUES (?,?,?,?,?)', [uuidv4(),'ai',result.reply||'',JSON.stringify(result),now()]);
    res.json({ data: result });
  } catch (err) { res.status(500).json({ error: (err as Error).message }); }
});
router.get('/ai/history', (_req, res) => { res.json({ data: all('SELECT * FROM ai_conversations ORDER BY created_at ASC LIMIT 100') }); });
router.delete('/ai/history', (_req, res) => { run('DELETE FROM ai_conversations'); res.json({ success: true }); });

// --- Sleep Analysis ---
router.get('/sleep/analysis', (_req, res) => {
  const records = all('SELECT date, sleep_hours, weight FROM body_records WHERE sleep_hours IS NOT NULL ORDER BY date');
  const profile = get('SELECT daily_calories FROM user_profile LIMIT 1');
  const lowSleep = records.filter((r:Record<string,unknown>)=>Number(r.sleep_hours)<6);
  const goodSleep = records.filter((r:Record<string,unknown>)=>Number(r.sleep_hours)>=7);
  res.json({ data: { totalRecords: records.length, lowSleepDays: lowSleep.length, goodSleepDays: goodSleep.length, message: lowSleep.length>goodSleep.length?'你睡眠不足的频率较高，注意休息':'睡眠状态良好', records } });
});

function parseJSON(s: string) { try { return JSON.parse(s); } catch { return {}; } }
export default router;
