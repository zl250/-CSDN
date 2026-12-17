// 姓名：张雪 学号：24001010727 日期：2026-12-03
// AI 能力路由：文章智能摘要（LLM 调用）
// 说明：配置了 ZX_LLM_API_KEY 时走真实大模型（OpenAI 兼容协议，如阿里云百炼/DashScope、火山方舟），
//       未配置时使用本地抽取式摘要算法降级，保证功能始终可用。

const express = require('express');
const router = express.Router();

// 统一响应工具（独立运行时兜底）
function zxOk(res, data, message) {
  if (typeof res.zxSuccess === 'function') return res.zxSuccess(data, message);
  res.json({ code: 0, message: message || 'ok', data });
}
function zxFail(res, message, code) {
  if (typeof res.zxError === 'function') return res.zxError(message, code || 500);
  res.json({ code: code || 500, message, data: null });
}

/* ---------- 工具：去除 HTML 标签 ---------- */
function zxStripHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/* ---------- 本地抽取式摘要 ---------- */
function zxLocalSummary(title, content) {
  var text = zxStripHtml(content);
  if (!text) return '本文暂无正文内容。';

  var sentences = text.split(/(?<=[。！？!?；;])/).map(function (s) { return s.trim(); }).filter(function (s) {
    return s.length >= 8;
  });
  if (sentences.length <= 2) return text.slice(0, 160) + (text.length > 160 ? '…' : '');

  // 词频统计（用于句子打分）
  var freq = {};
  sentences.forEach(function (s) {
    for (var i = 0; i < s.length - 1; i++) {
      var w = s.substr(i, 2);
      if (/[\u4e00-\u9fa5]{2}/.test(w)) {
        freq[w] = (freq[w] || 0) + 1;
      }
    }
  });

  var scored = sentences.map(function (s, idx) {
    var score = 0;
    for (var i = 0; i < s.length - 1; i++) {
      var w = s.substr(i, 2);
      if (/[\u4e00-\u9fa5]{2}/.test(w)) score += freq[w] || 0;
    }
    // 首句加权
    if (idx === 0) score *= 1.3;
    return { s: s, idx: idx, score: score / Math.sqrt(s.length) };
  });

  var picked = scored.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, 3)
    .sort(function (a, b) { return a.idx - b.idx; });

  return '本文《' + title + '》核心要点：' + picked.map(function (p) { return p.s; }).join('');
}

/* ---------- 调用真实大模型 ---------- */
async function zxCallLLM(title, content) {
  var apiKey = process.env.ZX_LLM_API_KEY;
  var baseUrl = process.env.ZX_LLM_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
  var model = process.env.ZX_LLM_MODEL || 'qwen-plus';

  if (!apiKey) return null;

  var plain = zxStripHtml(content).slice(0, 3000);
  var controller = new AbortController();
  var timeoutId = setTimeout(function () { controller.abort(); }, 25000);

  try {
    var response = await fetch(baseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'system',
            content: '你是一名专业技术编辑，请用 120 字以内的中文简洁概括文章核心内容，突出重点技术点，不使用 Markdown 标记。'
          },
          {
            role: 'user',
            content: '文章标题：' + title + '\n文章正文：' + plain
          }
        ],
        temperature: 0.3,
        max_tokens: 300
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error('大模型接口返回状态码 ' + response.status);
    }
    var data = await response.json();
    var summary = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!summary) throw new Error('大模型返回内容为空');
    return { summary: summary.trim(), provider: model };
  } catch (err) {
    console.warn('大模型调用失败，降级为本地摘要：', err.message);
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

/* ---------- 本地检索式回答（未配置密钥时降级） ---------- */
function zxLocalAnswer(title, content, question) {
  var text = zxStripHtml(content);
  if (!text) {
    return '当前未配置大模型密钥，暂时无法自由对话。请在环境变量中配置 ZX_LLM_API_KEY 后重试。';
  }

  // 总结类问题
  if (/总结|摘要|概括|讲了什么|主要内容|核心|要点/.test(question)) {
    return zxLocalSummary(title, content);
  }

  // 关键词检索：把问题拆成关键词，在原文里找包含关键词的句子
  var keywords = String(question)
    .replace(/[，。？！,.?!：:；;、（）()\s]+/g, ' ')
    .split(' ')
    .map(function (w) { return w.trim(); })
    .filter(function (w) { return w.length >= 2; })
    .slice(0, 8);

  var sentences = text.split(/(?<=[。！？!?；;])/).map(function (s) { return s.trim(); }).filter(Boolean);
  var hits = sentences.filter(function (s) {
    return keywords.some(function (kw) { return s.indexOf(kw) > -1; });
  }).slice(0, 3);

  if (hits.length) {
    return '（本地检索模式：未配置大模型密钥，返回原文中与问题最相关的内容）\n' + hits.join('\n');
  }
  return '文章中没有找到与「' + question + '」直接相关的内容。配置 ZX_LLM_API_KEY 后可开启智能问答，按你的问题自由作答。';
}

/* ---------- 清理模型输出里的 Markdown 标记 ---------- */
function zxCleanReply(text) {
  return String(text || '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/* ---------- 调用真实大模型（多轮对话） ---------- */
async function zxChatLLM(options) {
  var apiKey = process.env.ZX_LLM_API_KEY;
  var baseUrl = process.env.ZX_LLM_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
  var model = process.env.ZX_LLM_MODEL || 'qwen-plus';

  if (!apiKey) return null;

  var system = '你是「张雪的CSDN」技术博客网站内置的 AI 助手，精通前端、后端、数据库与 Web 开发。' +
    '请用简洁、专业的中文回答，条理清晰；不要输出 Markdown 标记（不要使用 ** 和 #）。';

  if (options.title || options.content) {
    var plain = zxStripHtml(options.content).slice(0, 3000);
    system += '\n\n下面是用户当前正在阅读的文章，回答时请优先结合文章内容：\n【标题】' +
      (options.title || '未命名') + '\n【正文】' + plain +
      '\n\n如果问题与本文无关，也可以按你自己的知识正常回答。';
  }

  var messages = [{ role: 'system', content: system }];
  var history = Array.isArray(options.history) ? options.history.slice(-10) : [];
  history.forEach(function (item) {
    if (!item) return;
    var role = item.role === 'assistant' ? 'assistant' : 'user';
    var text = String(item.content || '').slice(0, 1000).trim();
    if (text) messages.push({ role: role, content: text });
  });
  messages.push({ role: 'user', content: options.question });

  var controller = new AbortController();
  var timeoutId = setTimeout(function () { controller.abort(); }, 30000);

  try {
    var response = await fetch(baseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: 0.6,
        max_tokens: 600
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error('大模型接口返回状态码 ' + response.status);
    }
    var data = await response.json();
    var reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!reply) throw new Error('大模型返回内容为空');
    return { reply: zxCleanReply(reply), provider: model };
  } catch (err) {
    console.warn('大模型对话失败，降级为本地检索：', err.message);
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

// ==================== POST /api/ai/chat ====================
router.post('/chat', async (req, res) => {
  try {
    var question = String(req.body.zx_question || '').trim();
    if (!question) {
      return zxFail(res, '请输入你的问题', 400);
    }
    if (question.length > 500) {
      return zxFail(res, '问题太长啦，请控制在 500 字以内', 400);
    }

    var title = String(req.body.zx_title || '').trim();
    var content = String(req.body.zx_content || '').trim();
    var history = Array.isArray(req.body.zx_history) ? req.body.zx_history : [];

    var result = await zxChatLLM({
      title: title,
      content: content,
      question: question,
      history: history
    });
    if (result) {
      return zxOk(res, result, '回答成功');
    }

    // 降级：本地检索式回答
    zxOk(res, {
      reply: zxLocalAnswer(title, content, question),
      provider: '本地检索算法'
    }, '回答成功');
  } catch (error) {
    console.error('AI 对话错误:', error);
    zxFail(res, '回答失败：' + error.message);
  }
});

// ==================== POST /api/ai/summary ====================
router.post('/summary', async (req, res) => {
  try {
    var title = String(req.body.zx_title || '').trim();
    var content = String(req.body.zx_content || '').trim();

    if (!title && !content) {
      return zxFail(res, '缺少文章标题或正文', 400);
    }

    var result = await zxCallLLM(title, content);
    if (result) {
      return zxOk(res, result, '摘要生成成功');
    }

    // 降级：本地抽取式摘要
    var local = zxLocalSummary(title, content);
    zxOk(res, { summary: local, provider: '本地摘要算法' }, '摘要生成成功');
  } catch (error) {
    console.error('AI 摘要错误:', error);
    zxFail(res, '摘要生成失败：' + error.message);
  }
});

module.exports = router;
