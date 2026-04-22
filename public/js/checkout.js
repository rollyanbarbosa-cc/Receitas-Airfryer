(function () {
  const modal = document.getElementById('checkout-modal');
  const btnComprar = document.getElementById('btn-comprar');
  const modalClose = document.getElementById('modal-close');
  const form = document.getElementById('checkout-form');
  const formError = document.getElementById('form-error');
  const btnSubmit = document.getElementById('btn-submit');
  const btnText = document.getElementById('btn-submit-text');
  const btnLoading = document.getElementById('btn-submit-loading');
  const checkoutSuccess = document.getElementById('checkout-success');
  const formContainer = document.getElementById('checkout-form-container');

  // Open modal
  function openModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  // Close modal
  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  btnComprar && btnComprar.addEventListener('click', openModal);
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  // Payment method toggle
  const paymentOptions = document.querySelectorAll('.payment-option');
  const cardFields = document.getElementById('card-fields');
  const pixFields = document.getElementById('pix-fields');

  paymentOptions.forEach(function (option) {
    option.addEventListener('click', function () {
      paymentOptions.forEach(function (o) { o.classList.remove('active'); });
      option.classList.add('active');
      const radio = option.querySelector('input[type=radio]');
      radio.checked = true;

      if (radio.value === 'pix') {
        cardFields.style.display = 'none';
        pixFields.style.display = 'block';
      } else {
        cardFields.style.display = 'block';
        pixFields.style.display = 'none';
      }
    });
  });

  // Card number formatting
  const cardNumberInput = document.getElementById('cardNumber');
  if (cardNumberInput) {
    cardNumberInput.addEventListener('input', function () {
      let val = this.value.replace(/\D/g, '').substring(0, 16);
      this.value = val.replace(/(.{4})/g, '$1 ').trim();
    });
  }

  // Card expiry formatting
  const cardExpiryInput = document.getElementById('cardExpiry');
  if (cardExpiryInput) {
    cardExpiryInput.addEventListener('input', function () {
      let val = this.value.replace(/\D/g, '').substring(0, 4);
      if (val.length >= 3) val = val.substring(0, 2) + '/' + val.substring(2);
      this.value = val;
    });
  }

  // Show error
  function showError(msg) {
    formError.textContent = msg;
    formError.style.display = 'block';
    formError.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function hideError() {
    formError.style.display = 'none';
  }

  function setLoading(loading) {
    btnSubmit.disabled = loading;
    btnText.style.display = loading ? 'none' : 'inline';
    btnLoading.style.display = loading ? 'inline' : 'none';
  }

  // Submit
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideError();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value;

    if (!name || name.length < 2) {
      return showError('Informe seu nome completo.');
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return showError('Informe um e-mail válido.');
    }
    if (!paymentMethod) {
      return showError('Selecione uma forma de pagamento.');
    }

    if (paymentMethod === 'cartao') {
      const cardNum = (document.getElementById('cardNumber').value || '').replace(/\s/g, '');
      const expiry = document.getElementById('cardExpiry').value;
      const cvv = document.getElementById('cardCvv').value;
      const cardName = document.getElementById('cardName').value.trim();

      if (cardNum.length < 16) return showError('Informe o número completo do cartão.');
      if (expiry.length < 5) return showError('Informe a validade do cartão (MM/AA).');
      if (cvv.length < 3) return showError('Informe o CVV do cartão.');
      if (!cardName) return showError('Informe o nome como está no cartão.');
    }

    setLoading(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, paymentMethod }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Erro ao processar compra.');
      }

      formContainer.style.display = 'none';
      checkoutSuccess.style.display = 'block';
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  });

  // FAQ accordion
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const isOpen = btn.classList.contains('open');

      document.querySelectorAll('.faq-question.open').forEach(function (openBtn) {
        openBtn.classList.remove('open');
        openBtn.closest('.faq-item').querySelector('.faq-answer').style.display = 'none';
      });

      if (!isOpen) {
        btn.classList.add('open');
        answer.style.display = 'block';
      }
    });
  });
})();
