import { config } from '../config'; import { all, get } from '../db/connection';

const SYSTEM_PROMPT = `你是专业营养师+健身教练+睡眠健康顾问。每次回复JSON：

{
  "reply": "友好自然的完整回答",
  "diet": { "dailyCalories": 1800, "macros": "蛋白质/碳水/脂肪比例", "meals": [{"meal":"早餐","suggestion":"..."}] },
  "foodSwap": { "original": "用户想吃的垃圾食品", "alternative": "推荐替换品", "caloriesSaved": 数量, "reason": "替换理由" },
  "exercise": { "focus": ["重点部位"], "plan": [{"name":"动作","sets":"组数","reps":"次数"}], "videoKeywords": "搜索关键词" },
  "sleepTip": "根据用户睡眠数据的建议",
  "tip": "今日健康小贴士"
}

能力：
1. 根据用户身体数据+目标给饮食运动方案
2. 如果用户提到想吃不健康食物，主动推荐热量更低但口感相似的替换品（薯片→烤紫菜、奶茶→无糖酸奶+水果、可乐→气泡水+柠檬）
3. 分析用户睡眠数据，指出睡眠与饮食的关系
4. 如果用户没说睡眠相关内容不用强行提`;

export const aiCoach = {
  async chat(userMessage: string): Promise<Record<string, unknown>> {
    const profile = get('SELECT * FROM user_profile LIMIT 1');
    const recentRecords = all('SELECT * FROM body_records ORDER BY date DESC LIMIT 14');
    const conversations = all('SELECT * FROM ai_conversations ORDER BY created_at ASC LIMIT 20');

    // 计算睡眠统计
    const sleepRecords = recentRecords.filter(r => r.sleep_hours);
    const avgSleep = sleepRecords.length > 0 ? sleepRecords.reduce((s,r) => s + Number(r.sleep_hours), 0) / sleepRecords.length : 0;

    const context = [
      profile ? `目标: ${profile.goal}, 每日热量: ${profile.daily_calories}千卡, 身高: ${profile.height||'?'}cm, 目标体重: ${profile.target_weight||'?'}kg` : '',
      recentRecords.length > 0 ? `近14天记录: ${recentRecords.length}条, 平均睡眠: ${avgSleep.toFixed(1)}小时` : '',
    ].filter(Boolean).join('\n');

    const messages: Array<{role:string;content:string}> = [
      { role: 'system', content: SYSTEM_PROMPT + '\n\n用户数据：\n' + context },
    ];
    for (const c of conversations.slice(-10)) messages.push({ role: c.role as string, content: c.content as string });
    messages.push({ role: 'user', content: userMessage });

    const response = await fetch(config.llm.apiUrl, {
      method: 'POST', headers: { 'Content-Type':'application/json', 'Authorization':`Bearer ${config.llm.apiKey}` },
      body: JSON.stringify({ model: config.llm.model, max_tokens: 2000, temperature: 0.7, messages }),
    });

    if (!response.ok) throw new Error(`AI API error: ${response.status}`);
    const data = await response.json() as { choices: Array<{ message: { content: string } }> };
    return parseResponse(data.choices?.[0]?.message?.content || '{}');
  }
};

function parseResponse(text: string): Record<string, unknown> {
  try { const m = text.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, text]; return JSON.parse(m[1].trim()); }
  catch { return { reply: text }; }
}
