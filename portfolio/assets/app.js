(() => {
  'use strict';

  const state = { plate: 'ABC1D23', plan: 'COMPLETO', price: '13,90', unlocked: ['search'] };
  const panels = [...document.querySelectorAll('[data-panel]')];
  const stepButtons = [...document.querySelectorAll('[data-step-target]')];
  const toast = document.getElementById('toast');
  let processingTimer = null;

  const normalizePlate = (value) => value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
  const isValidPlate = (plate) => /^[A-Z]{3}(?:\d{4}|\d[A-Z]\d{2})$/.test(plate);

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function unlock(step) {
    if (!state.unlocked.includes(step)) state.unlocked.push(step);
    stepButtons.forEach((button) => {
      const enabled = state.unlocked.includes(button.dataset.stepTarget);
      button.disabled = !enabled;
      if (enabled && button.dataset.stepTarget !== step) button.classList.add('complete');
    });
  }

  function goToPanel(name) {
    if (!state.unlocked.includes(name)) return;
    panels.forEach((panel) => panel.classList.toggle('active', panel.dataset.panel === name));
    stepButtons.forEach((button) => {
      const active = button.dataset.stepTarget === name;
      button.classList.toggle('active', active);
      button.setAttribute('aria-current', active ? 'step' : 'false');
    });
    document.querySelector('.demo-stage').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function submitPlate(rawValue) {
    const plate = normalizePlate(rawValue);
    const error = document.getElementById('plate-error');
    if (!isValidPlate(plate)) {
      error.textContent = 'Digite uma placa válida no formato ABC1234 ou ABC1D23.';
      return;
    }
    error.textContent = '';
    state.plate = plate;
    document.getElementById('plate-input').value = plate;
    document.getElementById('preview-plate').textContent = plate;
    document.getElementById('report-plate').textContent = plate;
    unlock('plans');
    goToPanel('plans');
  }

  document.getElementById('plate-input').addEventListener('input', (event) => {
    event.target.value = normalizePlate(event.target.value);
    document.getElementById('plate-error').textContent = '';
  });

  document.getElementById('plate-form').addEventListener('submit', (event) => {
    event.preventDefault();
    submitPlate(document.getElementById('plate-input').value);
  });

  document.getElementById('sample-plate').addEventListener('click', () => submitPlate('ABC1D23'));

  document.querySelectorAll('[data-plan]').forEach((button) => {
    button.addEventListener('click', () => {
      state.plan = button.dataset.plan;
      state.price = button.dataset.price;
      document.getElementById('payment-plan').textContent = state.plan === 'COMPLETO' ? 'Completo' : 'Essencial';
      document.getElementById('payment-price').textContent = state.price;
      unlock('payment');
      goToPanel('payment');
    });
  });

  document.getElementById('copy-pix').addEventListener('click', async () => {
    const input = document.getElementById('pix-code');
    try {
      await navigator.clipboard.writeText(input.value);
      showToast('Código demonstrativo copiado.');
    } catch {
      input.select();
      document.execCommand('copy');
      showToast('Código demonstrativo copiado.');
    }
  });

  function startProcessing() {
    unlock('processing');
    goToPanel('processing');
    const rows = [...document.querySelectorAll('[data-process]')];
    const progressBar = document.getElementById('progress-bar');
    const progressPercent = document.getElementById('progress-percent');
    rows.forEach((row) => {
      row.classList.remove('running', 'done');
      row.querySelector('span').textContent = 'Aguardando';
    });
    let index = 0;
    let progress = 0;
    window.clearInterval(processingTimer);

    const advance = () => {
      rows.forEach((row, rowIndex) => {
        row.classList.toggle('running', rowIndex === index);
        if (rowIndex < index) {
          row.classList.add('done');
          row.classList.remove('running');
          row.querySelector('span').textContent = 'Concluído';
        } else if (rowIndex === index) {
          row.querySelector('span').textContent = 'Processando';
        }
      });
      progress = Math.min(100, index * 20 + 8);
      progressBar.style.width = `${progress}%`;
      progressPercent.textContent = `${progress}%`;
      index += 1;

      if (index > rows.length) {
        window.clearInterval(processingTimer);
        rows.forEach((row) => {
          row.classList.remove('running');
          row.classList.add('done');
          row.querySelector('span').textContent = 'Concluído';
        });
        progressBar.style.width = '100%';
        progressPercent.textContent = '100%';
        window.setTimeout(() => {
          unlock('report');
          goToPanel('report');
          showToast('Laudo demonstrativo concluído.');
        }, 600);
      }
    };
    advance();
    processingTimer = window.setInterval(advance, 720);
  }

  document.getElementById('confirm-payment').addEventListener('click', startProcessing);

  stepButtons.forEach((button) => button.addEventListener('click', () => goToPanel(button.dataset.stepTarget)));

  document.querySelectorAll('[data-report-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-report-tab]').forEach((tab) => {
        const active = tab === button;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('[data-tab-content]').forEach((content) => content.classList.toggle('active', content.dataset.tabContent === button.dataset.reportTab));
    });
  });

  document.getElementById('restart-demo').addEventListener('click', () => {
    window.clearInterval(processingTimer);
    state.unlocked = ['search'];
    stepButtons.forEach((button, index) => {
      button.disabled = index !== 0;
      button.classList.remove('complete');
    });
    document.getElementById('plate-input').value = '';
    document.getElementById('progress-bar').style.width = '0%';
    document.getElementById('progress-percent').textContent = '0%';
    goToPanel('search');
  });

  const dialog = document.getElementById('pdf-dialog');
  document.getElementById('fake-download').addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
})();
