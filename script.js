(() => {
  const DISCOUNT_RATE = 0.2;

  const PLANS = {
    start: {
      name: 'Старт',
      monthlyPrice: 490,
    },
    optimal: {
      name: 'Оптимальный',
      monthlyPrice: 1290,
    },
    business: {
      name: 'Бизнес',
      monthlyPrice: 2990,
    },
  };

  let currentBilling = 'month';
  let selectedPlanId = null;
  let lastFocusedElement = null;

  const billingButtons = document.querySelectorAll('[data-billing]');
  const planCards = document.querySelectorAll('[data-plan-id]');
  const pricingGrid = document.querySelector('.pricing__grid');

  const modal = document.getElementById('order-modal');
  const modalFormView = document.getElementById('modal-form-view');
  const modalSuccessView = document.getElementById('modal-success-view');
  const modalPlanName = document.getElementById('modal-plan-name');
  const modalBillingLabel = document.getElementById('modal-billing-label');
  const modalTotalAmount = document.getElementById('modal-total-amount');
  const orderForm = document.getElementById('order-form');
  const contactInput = document.getElementById('contact-input');
  const contactError = document.getElementById('contact-error');
  const successDetails = document.getElementById('modal-success-details');
  function formatRubles(value) {
    return new Intl.NumberFormat('uk-UA').format(value);
  }

  function calculatePrices(monthlyPrice) {
    const discountedMonthly = Math.round(monthlyPrice * (1 - DISCOUNT_RATE));
    const yearlyTotal = discountedMonthly * 12;
    const yearlySavings = monthlyPrice * 12 - yearlyTotal;
    return {
      discountedMonthly,
      yearlyTotal,
      yearlySavings,
    };
  }

  function renderPrices() {
    planCards.forEach((card) => {
      const planId = card.getAttribute('data-plan-id');
      const plan = PLANS[planId];
      if (!plan) return;

      const amountEl = card.querySelector('[data-price-value]');
      const noteEl = card.querySelector('[data-billing-note]');
      const currencyEl = card.querySelector('.plan-card__currency');
      
      if (currentBilling === 'year') {
        const { discountedMonthly, yearlyTotal, yearlySavings } = calculatePrices(
          plan.monthlyPrice
        );
        amountEl.textContent = formatRubles(yearlyTotal);
        currencyEl.textContent = 'грн / рік';
        noteEl.textContent = `Оплата за місяць: ${formatRubles(discountedMonthly)} грн (економія ${formatRubles(yearlySavings)} грн)`;
        noteEl.classList.add('is-yearly');
      } else {
        amountEl.textContent = formatRubles(plan.monthlyPrice);
        currencyEl.textContent = 'грн / міс';
        noteEl.textContent = 'Оплата помісячно';
        noteEl.classList.remove('is-yearly');
      }
    });
  }

  function setBilling(mode) {
    currentBilling = mode;
    billingButtons.forEach((btn) => {
      const isActive = btn.getAttribute('data-billing') === mode;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
    renderPrices();
  }

  function openOrderModal(planId, triggerEl) {
    const plan = PLANS[planId];
    if (!plan) return;

    selectedPlanId = planId;
    lastFocusedElement = triggerEl || document.activeElement;

    const { yearlyTotal } = calculatePrices(plan.monthlyPrice);
    const totalSum =
      currentBilling === 'year' ? yearlyTotal : plan.monthlyPrice;
    const billingText =
      currentBilling === 'year'
        ? 'За рік (зі знижкою 20%)'
        : 'Помісячно';
        

    modalPlanName.textContent = plan.name;
    modalBillingLabel.textContent = billingText;
    if (currentBilling === 'year') {
      modalTotalAmount.textContent = `${formatRubles(totalSum)} грн / рік`;
    } else {
      modalTotalAmount.textContent = `${formatRubles(totalSum)} грн / міс`;
    }

    orderForm.reset();
    contactInput.classList.remove('is-invalid');
    contactError.hidden = true;
    contactError.textContent = '';

    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    modal.hidden = false;

    contactInput.focus();
  }

  function closeOrderModal() {
    modal.hidden = true;
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  function isValidContact(rawValue) {
    const value = rawValue.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const digitsOnly = value.replace(/\D/g, '');
    return emailPattern.test(value) || digitsOnly.length >= 10;
  }

  billingButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-billing');
      if (mode && mode !== currentBilling) {
        setBilling(mode);
      }
    });
  });

  if (pricingGrid) {
    pricingGrid.addEventListener('click', (event) => {
      const button = event.target.closest('[data-select-plan]');
      if (!button) return;
      const planId = button.getAttribute('data-select-plan');
      openOrderModal(planId, button);
    });
  }

  modal.addEventListener('click', (event) => {
    if (event.target.closest('[data-modal-close]')) {
      closeOrderModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeOrderModal();
    }
  });

  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const contactValue = contactInput.value.trim();

    if (!isValidContact(contactValue)) {
      contactInput.classList.add('is-invalid');
      contactError.textContent =
        'Введіть коректний email або номер телефона (мінімум 10 цифр).';
      contactError.hidden = false;
      contactInput.focus();
      return;
    }

    const plan = PLANS[selectedPlanId];
    const { yearlyTotal } = calculatePrices(plan.monthlyPrice);
    const totalSum =
      currentBilling === 'year' ? yearlyTotal : plan.monthlyPrice;

    contactInput.classList.remove('is-invalid');
    contactError.hidden = true;
    successDetails.textContent = `Ми отримали заявку на тариф «${plan.name}» (${formatRubles(totalSum)} грн) і зв'яжемося з вами за контактом ${contactValue}.`;

    modalFormView.hidden = true;
    modalSuccessView.hidden = false;
  });

  renderPrices();
})();
