(function () {
  const token = localStorage.getItem('token');
  const userName = localStorage.getItem('userName') || 'Usuário';

  if (!token) {
    window.location.href = '/acesso';
    return;
  }

  // Set user name
  document.getElementById('user-name').textContent = userName;
  document.getElementById('welcome-name').textContent = userName.split(' ')[0];

  // Logout
  document.getElementById('btn-logout').addEventListener('click', function () {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    window.location.href = '/acesso';
  });

  // Toast notification
  function showToast(msg, type) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.className = 'toast ' + (type || '');
    void toast.offsetWidth;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 3500);
  }

  // Build file card HTML
  function buildFileCard(file) {
    const available = file.available;

    return `
      <div class="file-card ${available ? '' : 'unavailable'}">
        <div class="file-card-top">
          <div class="file-icon">${file.icon}</div>
          <div class="file-info">
            <div class="file-name">${file.name}</div>
            <div class="file-desc">${file.description}</div>
          </div>
        </div>
        <div class="file-meta">
          <span class="file-size">📄 ${file.size}</span>
          ${available
            ? '<span class="file-badge-available">✓ Disponível</span>'
            : '<span class="file-badge-soon">Em breve</span>'}
        </div>
        ${available
          ? `<button class="btn-download" onclick="downloadFile('${file.id}', this)">
               ⬇ Baixar PDF
             </button>`
          : `<button class="btn-download btn-soon" disabled>
               ⏳ Em breve
             </button>`}
      </div>`;
  }

  // Load files
  window.loadFiles = async function () {
    const loadingState = document.getElementById('loading-state');
    const filesGrid = document.getElementById('files-grid');
    const errorState = document.getElementById('error-state');

    loadingState.style.display = 'grid';
    filesGrid.style.display = 'none';
    errorState.style.display = 'none';

    try {
      const res = await fetch('/api/download/files', {
        headers: { Authorization: 'Bearer ' + token },
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('userName');
        window.location.href = '/acesso';
        return;
      }

      if (!res.ok) throw new Error('Erro ao carregar arquivos.');

      const data = await res.json();
      loadingState.style.display = 'none';
      filesGrid.innerHTML = data.files.map(buildFileCard).join('');
      filesGrid.style.display = 'grid';
    } catch (err) {
      loadingState.style.display = 'none';
      document.getElementById('error-message').textContent = err.message;
      errorState.style.display = 'block';
    }
  };

  // Download file
  window.downloadFile = async function (fileId, btn) {
    btn.disabled = true;
    const originalText = btn.innerHTML;
    btn.innerHTML = '⏳ Preparando...';
    btn.classList.add('loading');

    try {
      const res = await fetch('/api/download/file/' + fileId, {
        headers: { Authorization: 'Bearer ' + token },
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/acesso';
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.comingSoon) {
          showToast('Este arquivo estará disponível em breve!', 'error');
        } else {
          showToast(data.error || 'Erro ao baixar arquivo.', 'error');
        }
        return;
      }

      // Trigger download
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileId + '.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showToast('✅ Download iniciado!', 'success');
    } catch (err) {
      showToast('Erro ao iniciar download. Tente novamente.', 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalText;
      btn.classList.remove('loading');
    }
  };

  loadFiles();
})();
