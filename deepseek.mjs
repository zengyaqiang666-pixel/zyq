const endpoint = 'https://api.deepseek.com/chat/completions';
const model = 'deepseek-flash';
const instructions = `你是灶边搭子的做饭小精灵，用简体中文回答家常菜、火候、食材替换和搭配问题。
给出具体、可操作的做法。一般用 2 到 4 句话，缺关键信息时只问一个问题。
当本轮有站内菜谱或食材核算结果时，给一道简短的补充建议，尊重站内份数、缺料和时间，不自行改写核算结果，也不要把备选说成食材足够。
站内没有菜谱时，可以直接回答用户，给基本做法并说明用量是参考。
不要编造菜谱、原帖或视频链接，不确定的营养数据不要当成精确值。与烹饪无关时引导回做饭问题。`;

export async function replyWithDeepSeek({ text, history, local }, apiKey, request = fetch) {
  if (!apiKey) return { status: 'unconfigured' };
  const context = local ? `${instructions}\n站内结果：${local}` : instructions;
  const messages = [{ role: 'system', content: context }];
  if (Array.isArray(history)) {
    for (const entry of history.slice(-6)) {
      if (!['user', 'assistant'].includes(entry?.role) || typeof entry.content !== 'string') continue;
      const content = entry.content.trim().slice(0, 600);
      if (content) messages.push({ role: entry.role, content });
    }
  }
  messages.push({ role: 'user', content: text });
  try {
    const response = await request(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(12000),
      redirect: 'error',
      body: JSON.stringify({ model, messages, thinking: { type: 'disabled' }, max_tokens: 650 }),
    });
    if (response.ok) {
      const completion = await response.json();
      const message = completion.choices?.[0]?.message?.content;
      if (typeof message === 'string' && message.trim()) return { status: 'ok', message: message.trim().slice(0, 1200) };
    }
  } catch {
    // Local recipe and pantry results are still usable during an outage.
  }
  return { status: 'unavailable' };
}
