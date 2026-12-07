// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 会员中心页逻辑：成长值、等级、每日签到（localStorage 持久化）

(function () {
  var SIGN_KEY = 'zx_member_sign';
  var FAV_KEY = 'zx_favorites';
  var LEVEL_NEED = [0, 50, 150, 300, 500];

  var BENEFITS = [
    { lv: 1, icon: 'doc', title: '全站文章畅读', desc: '解锁全部原创技术文章与代码示例' },
    { lv: 2, icon: 'user', title: '专属等级标识', desc: '个人中心与评论区展示等级徽章' },
    { lv: 3, icon: 'fire', title: '文章优先推荐', desc: '新文章优先进入首页推荐位' },
    { lv: 4, icon: 'chart', title: '年度学习报告', desc: '解锁专属年度阅读与收藏数据报告' },
    { lv: 5, icon: 'shield', title: '专属客服通道', desc: '问题优先答疑，反馈优先处理' }
  ];

  var user = ZX.auth.getUser();

  function zxPad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function zxToday() {
    var d = new Date();
    return d.getFullYear() + '-' + zxPad(d.getMonth() + 1) + '-' + zxPad(d.getDate());
  }

  function zxDayDiff(from, to) {
    var a = new Date(from + 'T00:00:00');
    var b = new Date(to + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  }

  function zxReadSign() {
    try {
      var value = JSON.parse(localStorage.getItem(SIGN_KEY));
      return value || { days: 0, last: '' };
    } catch (e) {
      return { days: 0, last: '' };
    }
  }

  function zxFavCount() {
    try {
      var value = JSON.parse(localStorage.getItem(FAV_KEY));
      return Array.isArray(value) ? value.length : 0;
    } catch (e) {
      return 0;
    }
  }

  // 断签后连续天数从 0 重新计算
  function zxContinuousDays(sign) {
    if (!sign.last) return 0;
    return zxDayDiff(sign.last, zxToday()) <= 1 ? sign.days : 0;
  }

  function zxLevelOf(growth) {
    var lv = 1;
    for (var i = 0; i < LEVEL_NEED.length; i++) {
      if (growth >= LEVEL_NEED[i]) lv = i + 1;
    }
    return lv;
  }

  function zxRender() {
    var sign = zxReadSign();
    var days = zxContinuousDays(sign);
    var counts = {
      history: ZX.history.list().length,
      fav: zxFavCount(),
      follow: ZX.follow.count(),
      sub: ZX.subscribe.count()
    };
    var growth = counts.history * 2 + counts.fav * 5 + counts.follow * 3 + counts.sub * 2 + days * 10;
    var level = zxLevelOf(growth);

    // 用户信息
    var avatarBox = document.getElementById('zxMemberAvatar');
    if (user) {
      avatarBox.innerHTML = ZX.avatar(user, 'zx-avatar-lg');
      document.getElementById('zxMemberName').textContent = user.zx_nickname;
      document.getElementById('zxMemberSub').textContent = user.zx_bio || '@' + user.zx_username;
      document.getElementById('zxMemberLoginBtn').hidden = true;
    } else {
      avatarBox.innerHTML = '<div class="zx-avatar zx-avatar-lg">游</div>';
      document.getElementById('zxMemberName').textContent = '游客';
      document.getElementById('zxMemberSub').textContent = '登录后可累计成长值并解锁等级权益';
      document.getElementById('zxMemberLoginBtn').hidden = false;
    }
    document.getElementById('zxLevelBadge').textContent = 'Lv.' + level;

    // 成长值进度
    var nextNeed = LEVEL_NEED[level] === undefined ? null : LEVEL_NEED[level];
    var currentNeed = LEVEL_NEED[level - 1];
    document.getElementById('zxGrowthValue').textContent = growth;
    if (nextNeed === null) {
      document.getElementById('zxNextTip').textContent = '已达最高等级 Lv.5';
      document.getElementById('zxProgressBar').style.width = '100%';
    } else {
      document.getElementById('zxNextTip').textContent = '距离 Lv.' + (level + 1) + ' 还需 ' + (nextNeed - growth) + ' 成长值';
      var pct = Math.round(((growth - currentNeed) / (nextNeed - currentNeed)) * 100);
      document.getElementById('zxProgressBar').style.width = growth > 0 ? Math.max(4, Math.min(100, pct)) + '%' : '0%';
    }

    // 数据概览
    document.getElementById('zxStatHistory').textContent = counts.history;
    document.getElementById('zxStatFav').textContent = counts.fav;
    document.getElementById('zxStatFollow').textContent = counts.follow;
    document.getElementById('zxStatSub').textContent = counts.sub;

    // 签到
    var signBtn = document.getElementById('zxSignBtn');
    document.getElementById('zxSignDays').textContent = days;
    if (sign.last === zxToday()) {
      signBtn.disabled = true;
      signBtn.textContent = '今日已签到';
    } else {
      signBtn.disabled = false;
      signBtn.textContent = '签到 +10';
    }

    // 权益
    document.getElementById('zxBenefitGrid').innerHTML = BENEFITS.map(function (item) {
      var unlocked = level >= item.lv;
      return '<div class="zx-benefit-card' + (unlocked ? ' zx-unlocked' : '') + '">' +
        '<div class="zx-benefit-icon">' + ZX.icon(item.icon) + '</div>' +
        '<h4>' + item.title + '</h4>' +
        '<p>' + item.desc + '</p>' +
        '<span class="zx-benefit-tag">' + (unlocked ? '已解锁' : '需 Lv.' + item.lv) + '</span>' +
        '</div>';
    }).join('');
  }

  document.getElementById('zxMemberLoginBtn').addEventListener('click', function () {
    location.href = '/login.html?redirect=' + encodeURIComponent('/member.html');
  });

  document.getElementById('zxSignBtn').addEventListener('click', function () {
    if (!user) {
      ZX.toast('请先登录后再签到', 'error');
      setTimeout(function () {
        location.href = '/login.html?redirect=' + encodeURIComponent('/member.html');
      }, 800);
      return;
    }
    var sign = zxReadSign();
    var today = zxToday();
    if (sign.last === today) {
      ZX.toast('今天已经签到过了', 'info');
      return;
    }
    var nextDays = zxDayDiff(sign.last, today) === 1 ? sign.days + 1 : 1;
    localStorage.setItem(SIGN_KEY, JSON.stringify({ days: nextDays, last: today }));
    ZX.toast('签到成功，成长值 +10', 'success');
    zxRender();
  });

  zxRender();
})();
