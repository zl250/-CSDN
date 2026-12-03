// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 登录页脚本：图形验证码（Canvas）、表单校验、登录请求
// =======================================================

(function () {
  'use strict';

  var zxCaptchaCode = '';

  /* ---------- Canvas 图形验证码 ---------- */
  function zxGenerateCaptcha() {
    var canvas = document.getElementById('zxCaptchaCanvas');
    var ctx = canvas.getContext('2d');
    var width = 110;
    var height = 42;
    canvas.width = width;
    canvas.height = height;

    // 字符集（去掉易混淆的 0/O/1/I）
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    zxCaptchaCode = '';
    for (var i = 0; i < 4; i++) {
      zxCaptchaCode += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    // 背景
    ctx.fillStyle = '#f7f8fa';
    ctx.fillRect(0, 0, width, height);

    // 干扰线
    for (var l = 0; l < 4; l++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.lineTo(Math.random() * width, Math.random() * height);
      ctx.strokeStyle = 'rgba(160,160,175,0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 干扰点
    for (var d = 0; d < 30; d++) {
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, 1, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(150,150,165,0.5)';
      ctx.fill();
    }

    // 文字
    var colors = ['#fc5531', '#1e80ff', '#7b5cd6', '#2bb673'];
    for (var j = 0; j < 4; j++) {
      ctx.save();
      ctx.font = 'bold ' + (20 + Math.random() * 5) + 'px Arial';
      ctx.fillStyle = colors[j % colors.length];
      ctx.translate(16 + j * 23, 27);
      ctx.rotate((Math.random() - 0.5) * 0.45);
      ctx.fillText(zxCaptchaCode.charAt(j), 0, 0);
      ctx.restore();
    }
  }

  /* ---------- 校验工具 ---------- */
  function zxSetError(inputId, errId, msg) {
    var input = document.getElementById(inputId);
    var err = document.getElementById(errId);
    if (msg) {
      input.classList.add('zx-error');
      err.textContent = msg;
      return false;
    }
    input.classList.remove('zx-error');
    err.textContent = '';
    return true;
  }

  function zxValidateForm() {
    var username = document.getElementById('zxLoginUsername').value.trim();
    var password = document.getElementById('zxLoginPassword').value;
    var captcha = document.getElementById('zxLoginCaptcha').value.trim();

    var ok = true;

    if (!username) {
      ok = zxSetError('zxLoginUsername', 'zxLoginUsernameErr', '请输入用户名') && ok;
    } else if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      ok = zxSetError('zxLoginUsername', 'zxLoginUsernameErr', '用户名为 3-20 位字母、数字或下划线') && ok;
    } else {
      ok = zxSetError('zxLoginUsername', 'zxLoginUsernameErr', '') && ok;
    }

    if (!password) {
      ok = zxSetError('zxLoginPassword', 'zxLoginPasswordErr', '请输入密码') && ok;
    } else if (password.length < 6) {
      ok = zxSetError('zxLoginPassword', 'zxLoginPasswordErr', '密码长度至少 6 位') && ok;
    } else {
      ok = zxSetError('zxLoginPassword', 'zxLoginPasswordErr', '') && ok;
    }

    if (!captcha) {
      ok = zxSetError('zxLoginCaptcha', 'zxLoginCaptchaErr', '请输入图形验证码') && ok;
    } else if (captcha.toUpperCase() !== zxCaptchaCode) {
      ok = zxSetError('zxLoginCaptcha', 'zxLoginCaptchaErr', '验证码错误，请重新输入') && ok;
    } else {
      ok = zxSetError('zxLoginCaptcha', 'zxLoginCaptchaErr', '') && ok;
    }

    return ok;
  }

  /* ---------- 提交登录 ---------- */
  async function zxSubmitLogin(e) {
    e.preventDefault();
    if (!zxValidateForm()) return;

    var btn = document.getElementById('zxLoginSubmit');
    btn.disabled = true;
    btn.textContent = '登录中...';

    try {
      var data = await ZX.api('/user/login', {
        method: 'POST',
        body: {
          zx_username: document.getElementById('zxLoginUsername').value.trim(),
          zx_password: document.getElementById('zxLoginPassword').value
        }
      });

      ZX.auth.setAuth(data.zx_token, data.zx_user);
      ZX.toast('登录成功，欢迎回来', 'success');

      var params = new URLSearchParams(location.search);
      var redirect = params.get('redirect');
      setTimeout(function () {
        if (redirect) {
          location.href = decodeURIComponent(redirect);
        } else if (data.zx_user.zx_role === 'admin') {
          location.href = '/admin/index.html';
        } else {
          location.href = '/index.html';
        }
      }, 700);
    } catch (err) {
      ZX.toast(err.message, 'error');
      zxGenerateCaptcha();
      document.getElementById('zxLoginCaptcha').value = '';
    } finally {
      btn.disabled = false;
      btn.textContent = '登 录';
    }
  }

  function zxInitLogin() {
    zxGenerateCaptcha();
    document.getElementById('zxCaptchaCanvas').addEventListener('click', zxGenerateCaptcha);
    document.getElementById('zxLoginForm').addEventListener('submit', zxSubmitLogin);

    // 已登录直接跳转
    if (ZX.auth.isLogin()) {
      ZX.toast('你已登录，正在跳转...', 'success');
      setTimeout(function () { location.href = '/index.html'; }, 800);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitLogin);
  } else {
    zxInitLogin();
  }
})();
