// =======================================================
// 姓名：张雪  学号：24001010727  日期：2026-12-03
// 注册页脚本：正则表单校验、注册请求
// =======================================================

(function () {
  'use strict';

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
    var username = document.getElementById('zxRegUsername').value.trim();
    var nickname = document.getElementById('zxRegNickname').value.trim();
    var email = document.getElementById('zxRegEmail').value.trim();
    var password = document.getElementById('zxRegPassword').value;
    var password2 = document.getElementById('zxRegPassword2').value;
    var agree = document.getElementById('zxRegAgree').checked;

    var ok = true;

    // 用户名：3-20 位字母、数字、下划线
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      ok = zxSetError('zxRegUsername', 'zxRegUsernameErr', '用户名为 3-20 位字母、数字或下划线') && ok;
    } else {
      ok = zxSetError('zxRegUsername', 'zxRegUsernameErr', '') && ok;
    }

    // 昵称：选填，若填则 1-20 位
    if (nickname && nickname.length > 20) {
      ok = zxSetError('zxRegNickname', 'zxRegNicknameErr', '昵称不能超过 20 个字符') && ok;
    } else {
      ok = zxSetError('zxRegNickname', 'zxRegNicknameErr', '') && ok;
    }

    // 邮箱
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      ok = zxSetError('zxRegEmail', 'zxRegEmailErr', '请输入正确的邮箱地址') && ok;
    } else {
      ok = zxSetError('zxRegEmail', 'zxRegEmailErr', '') && ok;
    }

    // 密码：6-20 位
    if (password.length < 6 || password.length > 20) {
      ok = zxSetError('zxRegPassword', 'zxRegPasswordErr', '密码长度为 6-20 位') && ok;
    } else {
      ok = zxSetError('zxRegPassword', 'zxRegPasswordErr', '') && ok;
    }

    // 确认密码
    if (!password2) {
      ok = zxSetError('zxRegPassword2', 'zxRegPassword2Err', '请再次输入密码') && ok;
    } else if (password2 !== password) {
      ok = zxSetError('zxRegPassword2', 'zxRegPassword2Err', '两次输入的密码不一致') && ok;
    } else {
      ok = zxSetError('zxRegPassword2', 'zxRegPassword2Err', '') && ok;
    }

    // 协议
    var agreeErr = document.getElementById('zxRegAgreeErr');
    if (!agree) {
      agreeErr.textContent = '请先勾选并同意用户协议';
      ok = false;
    } else {
      agreeErr.textContent = '';
    }

    return ok;
  }

  async function zxSubmitRegister(e) {
    e.preventDefault();
    if (!zxValidateForm()) return;

    var btn = document.getElementById('zxRegSubmit');
    btn.disabled = true;
    btn.textContent = '注册中...';

    try {
      await ZX.api('/user/register', {
        method: 'POST',
        body: {
          zx_username: document.getElementById('zxRegUsername').value.trim(),
          zx_password: document.getElementById('zxRegPassword').value,
          zx_email: document.getElementById('zxRegEmail').value.trim(),
          zx_nickname: document.getElementById('zxRegNickname').value.trim()
        }
      });
      ZX.toast('注册成功，正在前往登录', 'success');
      setTimeout(function () { location.href = '/login.html'; }, 900);
    } catch (err) {
      ZX.toast(err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '注 册';
    }
  }

  function zxInitRegister() {
    document.getElementById('zxRegisterForm').addEventListener('submit', zxSubmitRegister);

    // 实时校验反馈（失焦时）
    var fields = [
      ['zxRegUsername', 'zxRegUsernameErr'],
      ['zxRegEmail', 'zxRegEmailErr'],
      ['zxRegPassword', 'zxRegPasswordErr']
    ];
    fields.forEach(function (pair) {
      var input = document.getElementById(pair[0]);
      input.addEventListener('blur', function () {
        if (input.id === 'zxRegUsername' && input.value && !/^[a-zA-Z0-9_]{3,20}$/.test(input.value.trim())) {
          zxSetError(pair[0], pair[1], '用户名为 3-20 位字母、数字或下划线');
        } else if (input.id === 'zxRegEmail' && input.value && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(input.value.trim())) {
          zxSetError(pair[0], pair[1], '请输入正确的邮箱地址');
        } else if (input.id === 'zxRegPassword' && input.value && input.value.length < 6) {
          zxSetError(pair[0], pair[1], '密码长度为 6-20 位');
        } else if (input.value) {
          zxSetError(pair[0], pair[1], '');
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zxInitRegister);
  } else {
    zxInitRegister();
  }
})();
