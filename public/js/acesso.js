(function () {
  const cardLogin = document.getElementById('card-login');
  const cardForgot = document.getElementById('card-forgot');
  const cardReset = document.getElementById('card-reset');

  const loginForm = document.getElementById('login-form');
  const forgotForm = document.getElementById('forgot-form');
  const resetForm = document.getElementById('reset-form');

  // Detect reset token in URL
  const params = new URLSearchParams(window.location.search);
  const resetToken = params.get('reset');

  if (resetToken) {
    cardLogin.style.display = 'none';
    cardReset.style.display = 'block';
  }

  // Show/hide forms
  document.getElementById('show-forgot').addEventListener('click', function (e) {
    e.preventDefault();
    cardLogin.style.display = 'none';
    cardForgot.style.display = 'block';
  });

  document.getElementById('show-login').addEventListener('click', function (e) {
    e.preventDefault();
    cardForgot.style.display = 'none';
    cardLogin.style.display = 'block';
  });

  // Toggle password visibility
  const toggleBtn = document.getElementById('toggle-password');
  const passwordInput = document.getElementById('password');
  toggleBtn.addEventListener('click', function () {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    toggleBtn.textContent = isPassword ? '🙈' : '👁';
  });

  function setAlert(id, msg, type) {
    const el = document.getElementById(id);
    if (!msg) { el.style.display = 'none'; return; }
    el.textContent = msg;
    el.className = 'alert alert-' + type;
    el.style.display = 'block';
  }

  function setLoading(btnId, textId, loadingId, loading) {
    const btn = document.getElementById(btnId);
    btn.disabled = loading;
    document.getElementById(textId).style.display = loading ? 'none' : 'inline';
    document.getElementById(loadingId).style.display = loading ? 'inline' : 'none';
  }

  // Login
  loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    setAlert('login-error', null, '');

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password) {
      return setAlert('login-error', 'Preencha e-mail e senha.', 'error');
    }

    setLoading('btn-login', 'btn-login-text', 'btn-login-loading', true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Erro ao fazer login.');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('userName', data.name);
      window.location.href = '/dashboard';
    } catch (err) {
      setAlert('login-error', err.message, 'error');
    } finally {
      setLoading('btn-login', 'btn-login-text', 'btn-login-loading', false);
    }
  });

  // Forgot password
  forgotForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    setAlert('forgot-error', null, '');
    setAlert('forgot-success', null, '');

    const email = document.getElementById('forgot-email').value.trim();

    if (!email) {
      return setAlert('forgot-error', 'Informe o e-mail.', 'error');
    }

    setLoading('btn-forgot', 'btn-forgot-text', 'btn-forgot-loading', true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Erro.');

      setAlert('forgot-success', data.message || 'Instruções enviadas para o seu e-mail!', 'success');
      forgotForm.reset();
    } catch (err) {
      setAlert('forgot-error', err.message, 'error');
    } finally {
      setLoading('btn-forgot', 'btn-forgot-text', 'btn-forgot-loading', false);
    }
  });

  // Reset password
  if (resetForm) {
    resetForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      setAlert('reset-error', null, '');
      setAlert('reset-success', null, '');

      const newPassword = document.getElementById('new-password').value;
      const confirmPassword = document.getElementById('confirm-password').value;

      if (newPassword.length < 6) {
        return setAlert('reset-error', 'A senha deve ter no mínimo 6 caracteres.', 'error');
      }
      if (newPassword !== confirmPassword) {
        return setAlert('reset-error', 'As senhas não coincidem.', 'error');
      }

      setLoading('btn-reset', 'btn-reset-text', 'btn-reset-loading', true);

      try {
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: resetToken, password: newPassword }),
        });

        const data = await res.json();

        if (!res.ok) throw new Error(data.error || 'Erro ao redefinir senha.');

        setAlert('reset-success', 'Senha alterada com sucesso! Redirecionando...', 'success');
        resetForm.reset();

        setTimeout(function () { window.location.href = '/acesso'; }, 2000);
      } catch (err) {
        setAlert('reset-error', err.message, 'error');
      } finally {
        setLoading('btn-reset', 'btn-reset-text', 'btn-reset-loading', false);
      }
    });
  }

  // Redirect if already logged in
  const token = localStorage.getItem('token');
  if (token && !resetToken) {
    window.location.href = '/dashboard';
  }
})();
