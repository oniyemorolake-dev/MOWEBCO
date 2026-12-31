function toggleNav(force) {
    const isOpen = document.getElementById('navLinks').classList.toggle('open', force);
    document.getElementById('hamburger').setAttribute('aria-expanded', String(isOpen));
  }

  document.querySelectorAll('#navLinks a').forEach((link) => link.addEventListener('click', () => toggleNav(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.getElementById('navLinks').classList.contains('open')) {
      toggleNav(false);
      document.getElementById('hamburger').focus();
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

  // Hide the floating button beside the hero buttons, and over the enquiry section so it never covers the form
  const floatingCta = document.getElementById('floatingCta');
  if (floatingCta) {
    const onScreen = new Set();
    const ctaObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target)));
      floatingCta.classList.toggle('is-hidden', onScreen.size > 0);
    });
    document.querySelectorAll('.hero-btns, #contact').forEach((el) => ctaObserver.observe(el));
  }

  // Open the optional project brief when someone follows a link to it
  function openBriefFromHash() {
    const brief = document.getElementById('start-project');
    if (brief && window.location.hash === '#start-project') {
      brief.open = true;
      brief.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', openBriefFromHash);
  openBriefFromHash();

  function trackEvent(eventName, payload = {}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName, ...payload, timestamp: Date.now() });

    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
  }

  document.querySelectorAll('[data-track]').forEach((el) => {
    el.addEventListener('click', () => {
      trackEvent('cta_click', {
        label: el.dataset.track,
        text: (el.textContent || '').trim()
      });
    });
  });

  function bindAjaxForm(config) {
    const form = document.getElementById(config.formId);
    const button = document.getElementById(config.buttonId);
    const status = document.getElementById(config.statusId);

    if (!form || !button || !status) {
      return;
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      status.className = 'form-status';
      status.textContent = config.loadingText;
      button.disabled = true;

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) {
          throw new Error('Request failed');
        }

        trackEvent(config.successEvent, { source: config.source });
        status.className = 'form-status success';
        status.textContent = config.successText;
        form.reset();
      } catch (error) {
        trackEvent(config.errorEvent, { source: config.source });
        status.className = 'form-status error';
        status.textContent = config.errorText;
      } finally {
        button.disabled = false;
      }
    });
  }

  bindAjaxForm({
    formId: 'quickEnquiryForm',
    buttonId: 'quickSubmitBtn',
    statusId: 'quickFormStatus',
    loadingText: 'Sending your message...',
    successText: 'Thank you! Your message is on its way. I will reply within 24 hours. 🦋',
    errorText: 'Something went wrong. Please try again or email me directly at mowebsiteco@gmail.com.',
    successEvent: 'quick_enquiry_submit_success',
    errorEvent: 'quick_enquiry_submit_error',
    source: 'quick_enquiry_form'
  });

  bindAjaxForm({
    formId: 'projectRequirementsForm',
    buttonId: 'projectSubmitBtn',
    statusId: 'projectFormStatus',
    loadingText: 'Sending your project brief...',
    successText: 'Thank you! I will review your project brief and reply within 24 hours. 🦋',
    errorText: 'Something went wrong. Please try again or email me directly at mowebsiteco@gmail.com.',
    successEvent: 'project_requirements_submit_success',
    errorEvent: 'project_requirements_submit_error',
    source: 'project_requirements_form'
  });
