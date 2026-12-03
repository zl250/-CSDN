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
