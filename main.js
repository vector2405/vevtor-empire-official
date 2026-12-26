/* Vector Empire — accessible navigation, motion and contact interactions */
(() => {
  'use strict';

  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const navLinks = [...document.querySelectorAll('.nav-link')];

  const closeMenu = ({ returnFocus = false } = {}) => {
    if (!menuToggle || !nav) return;
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    if (returnFocus) menuToggle.focus();
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      nav.classList.toggle('open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    });

    navLinks.forEach((link) => link.addEventListener('click', () => closeMenu()));

    document.addEventListener('click', (event) => {
      if (!nav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu({ returnFocus: true });
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) closeMenu();
    }, { passive: true });
  }

  // Reveal content as it enters the viewport, while respecting reduced motion.
  const revealItems = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // Back-to-top control.
  const backTop = document.querySelector('.back-top');
  const updateBackTop = () => {
    if (backTop) backTop.classList.toggle('visible', window.scrollY > 500);
  };
  window.addEventListener('scroll', updateBackTop, { passive: true });
  updateBackTop();
  if (backTop) {
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  // Keep the copyright year current.
  const year = document.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Highlight the navigation item for the section currently in view.
  const observedSections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && navLinks.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const currentId = entry.target.id;
        navLinks.forEach((link) => {
          const isCurrent = link.getAttribute('href') === `#${currentId}`;
          link.classList.toggle('active', isCurrent);
          if (isCurrent) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  // Contact form: submit through Formspree without leaving the page.
  const contactForm = document.querySelector('#contact-form');
  const formNote = document.querySelector('#form-note');
  const submitButton = contactForm?.querySelector('[type="submit"]');
  const emailFallbackButton = document.querySelector('#send-by-email');
  const setFormMessage = (message, state = 'info') => {
    if (!formNote) return;
    formNote.textContent = message;
    formNote.dataset.state = state;
  };

  if (contactForm) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      // Submit every valid visitor message to Formspree.
      // Do not show success or reset the form before Formspree accepts it.

      if (!navigator.onLine) {
        setFormMessage('You appear to be offline. Please reconnect and try again, or use the email-app option below.', 'error');
        return;
      }

      const originalButtonText = submitButton?.innerHTML;
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute('aria-busy', 'true');
        submitButton.textContent = 'Sending…';
      }
      setFormMessage('Sending your message…');

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { Accept: 'application/json' }
        });
        if (!response.ok) {
          let detail = '';
          try {
            const result = await response.json();
            detail = Array.isArray(result.errors) ? result.errors.map((item) => item.message).join(' ') : '';
          } catch (_) { /* The server may return a non-JSON error page. */ }
          throw new Error(detail || `Form submission failed (${response.status}).`);
        }
        contactForm.reset();
        setFormMessage('Your message was accepted by the contact service. If you do not receive a reply, please email us directly using the Gmail link above.', 'success');
      } catch (error) {
        const reason = error instanceof Error && error.message
          ? ` (${error.message})`
          : '';
        setFormMessage(`Your message could not be submitted${reason}. Please try again, or use the Gmail email option below.`, 'error');
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute('aria-busy');
          submitButton.innerHTML = originalButtonText || 'Send message';
        }
      }
    });
  }

  if (emailFallbackButton && contactForm) {
    emailFallbackButton.addEventListener('click', () => {
      const name = document.querySelector('#visitor-name')?.value.trim() || '';
      const email = document.querySelector('#visitor-email')?.value.trim() || '';
      const message = document.querySelector('#visitor-message')?.value.trim() || '';
      const service = document.querySelector('#visitor-service')?.value || 'Not specified';
      if (!name || !email || !message) {
        setFormMessage('Please fill in your name, email address and message first.', 'error');
        contactForm.reportValidity();
        return;
      }
      const subject = encodeURIComponent(`Vector Empire enquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nReply email: ${email}\nService: ${service}\n\nMessage:\n${message}`);
      const gmailCompose = `https://mail.google.com/mail/?view=cm&fs=1&to=vectorempire.tech@gmail.com&su=${subject}&body=${body}`;
      const mailWindow = window.open(gmailCompose, '_blank', 'noopener,noreferrer');
      if (!mailWindow) window.location.href = `mailto:vectorempire.tech@gmail.com?subject=${subject}&body=${body}`;
    });
  }

  // Accessible graphic-design preview. Uses the browser's native dialog element.
  const designDialog = document.querySelector('#design-lightbox');
  const designPreview = designDialog?.querySelector('.lightbox-image');
  const designTitle = designDialog?.querySelector('.lightbox-title');
  const designClose = designDialog?.querySelector('.lightbox-close');
  const designCards = document.querySelectorAll('[data-lightbox]');

  if (designDialog && designPreview && designTitle) {
    designCards.forEach((card) => {
      card.addEventListener('click', () => {
        const imagePath = card.getAttribute('data-lightbox');
        const title = card.getAttribute('data-title') || 'Design preview';
        const thumbnail = card.querySelector('img');
        if (!imagePath) return;
        designPreview.src = imagePath;
        designPreview.alt = thumbnail?.alt || title;
        designTitle.textContent = title;
        if (typeof designDialog.showModal === 'function') designDialog.showModal();
      });
    });

    const closeDesignPreview = () => {
      if (designDialog.open) designDialog.close();
    };
    designClose?.addEventListener('click', closeDesignPreview);
    designDialog.addEventListener('click', (event) => {
      if (event.target === designDialog) closeDesignPreview();
    });
    designDialog.addEventListener('close', () => {
      designPreview.removeAttribute('src');
      designPreview.alt = '';
    });
  }

})();
