// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 后台仪表盘脚本：统计卡片 + ECharts 图表（真实接口数据）
// =======================================================

(function () {
  'use strict';

  var zxCharts = [];

  function zxRenderStats(overview) {
    var cards = [
      { icon: 'doc', cls: 'zx-c1', num: overview.total_articles, label: '文章总数' },
      { icon: 'eye', cls: 'zx-c2', num: ZX.formatNum(overview.total_views), label: '总阅读量' },
      { icon: 'users', cls: 'zx-c3', num: overview.total_users, label: '注册用户' },
      { icon: 'comment', cls: 'zx-c4', num: overview.total_comments, label: '评论总数' }
    ];
    document.getElementById('zxStatGrid').innerHTML = cards.map(function (c) {
      return '<div class="zx-stat-card">' +
        '<div class="zx-stat-icon ' + c.cls + '">' + ZX.icon(c.icon) + '</div>' +
        '<div><div class="zx-stat-num">' + c.num + '</div>' +
        '<div class="zx-stat-label">' + c.label + '</div></div></div>';
    }).join('');
  }

  /* ---------- 分类柱状图 ---------- */
  function zxRenderCategoryChart(stats) {
    var chart = echarts.init(document.getElementById('zxCategoryChart'));
    var data = (stats || []).slice(0, 8);

    chart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 10, right: 16, top: 20, bottom: 10, containLabel: true },
      xAxis: {
        type: 'category',
        data: data.map(function (d) { return d.zx_name; }),
        axisLabel: { color: '#999aaa', fontSize: 11, interval: 0, rotate: 20 },
        axisLine: { lineStyle: { color: '#e8e8ed' } },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: '#999aaa', fontSize: 11 },
        splitLine: { lineStyle: { color: '#f2f3f5' } }
      },
      series: [{
        type: 'bar',
        data: data.map(function (d) { return d.zx_count; }),
        barWidth: '46%',
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#ff8a65' },
            { offset: 1, color: '#fc5531' }
          ])
        }
      }]
    });
    zxCharts.push(chart);
  }

  /* ---------- 近 7 天折线图（补齐空缺日期） ---------- */
  function zxRenderDailyChart(stats) {
    var chart = echarts.init(document.getElementById('zxDailyChart'));
    var map = {};
    (stats || []).forEach(function (d) {
      var key = new Date(d.zx_date).toISOString().slice(0, 10);
      map[key] = d.zx_count;
    });

    var days = [];
    var values = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      var key = d.toISOString().slice(0, 10);
      days.push(key.slice(5));
      values.push(map[key] || 0);
    }

    chart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 10, right: 16, top: 24, bottom: 10, containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: days,
        axisLabel: { color: '#999aaa', fontSize: 11 },
        axisLine: { lineStyle: { color: '#e8e8ed' } },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: '#999aaa', fontSize: 11 },
        splitLine: { lineStyle: { color: '#f2f3f5' } }
      },
      series: [{
        type: 'line',
        smooth: true,
        data: values,
        symbolSize: 7,
        lineStyle: { width: 3, color: '#1e80ff' },
        itemStyle: { color: '#1e80ff', borderColor: '#fff', borderWidth: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(30,128,255,0.28)' },
            { offset: 1, color: 'rgba(30,128,255,0.02)' }
          ])
        }
      }]
    });
    zxCharts.push(chart);
  }

  /* ---------- 热门文章表格 ---------- */
  function zxRenderTopArticles(list) {
    var box = document.getElementById('zxTopArticles');
    if (!list || !list.length) {
      box.innerHTML = '<div class="zx-empty">暂无数据</div>';
      return;
    }
    var rows = list.map(function (item, index) {
      return '<tr>' +
        '<td style="width:60px"><span class="zx-side-rank ' + (index === 0 ? 'zx-rank-1' : index === 1 ? 'zx-rank-2' : index === 2 ? 'zx-rank-3' : '') + '">' + (index + 1) + '</span></td>' +
        '<td class="zx-col-title">' + ZX.escape(item.zx_title) + '</td>' +
        '<td style="width:140px">' + ZX.icon('eye') + ' ' + ZX.formatNum(item.zx_views) + '</td>' +
        '<td style="width:120px"><a class="zx-link-btn" href="/detail.html?id=' + item.zx_id + '" target="_blank">查看</a></td>' +
        '</tr>';
    }).join('');

    box.innerHTML = '<table class="zx-table"><thead><tr>' +
      '<th>排名</th><th>标题</th><th>浏览量</th><th>操作</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table>';
  }

  async function zxInitDashboard() {
    var ok = await ZXAdmin.guard();
    if (!ok) return;

    try {
      var stat = await ZX.api('/articles/admin/stat');
      zxRenderStats(stat.overview);
      zxRenderCategoryChart(stat.category_stats);
      zxRenderDailyChart(stat.daily_stats);
      zxRenderTopArticles(stat.top_articles);
    } catch (e) {
      ZX.toast('统计数据加载失败：' + e.message, 'error');
    }

    window.addEventListener('resize', function () {
      zxCharts.forEach(function (c) { c.resize(); });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitDashboard);
  } else {
    zxInitDashboard();
  }
})();
