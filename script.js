document.addEventListener('DOMContentLoaded', () => {

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     1. Footer year
  --------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     2. Sticky header on scroll
  --------------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  const onScrollHeader = () => {
    header.classList.toggle('scrolled', window.scrollY > 12);
  };
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------------------------------------------------------
     3. Mobile nav toggle
  --------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------------------------------------------------------
     4. Scroll-spy: highlight active nav link
  --------------------------------------------------------- */
  const sections = document.querySelectorAll('main section[id]');
  const navItems = document.querySelectorAll('.nav-link');

  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navItems.forEach(item => {
          item.classList.toggle('active', item.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  sections.forEach(sec => spyObserver.observe(sec));

  /* ---------------------------------------------------------
     5. Scroll reveal animations
  --------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');

  if (prefersReducedMotion) {
    revealEls.forEach(el => el.classList.add('in-view'));
  } else {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  }

  /* ---------------------------------------------------------
     6. Hero terminal boot sequence (typing effect)
  --------------------------------------------------------- */
  const terminalBody = document.getElementById('terminalBody');
  const bootLines = [
    { text: '$ ssh satria@network-portfolio', dim: false },
    { text: 'Connecting to Malang-ID... done', dim: true },
    { text: 'Authenticating... success', dim: true },
    { text: 'Loading profile: Network System Administrator', dim: true },
    { text: 'Welcome back, Satria Nugraha V.', dim: false }
  ];

  function typeTerminal() {
    let lineIndex = 0;
    let charIndex = 0;
    let currentLine = document.createElement('span');
    currentLine.className = 'line';
    terminalBody.appendChild(currentLine);

    const cursor = document.createElement('span');
    cursor.className = 'cursor';

    function step() {
      if (lineIndex >= bootLines.length) {
        currentLine.appendChild(cursor);
        return;
      }
      const line = bootLines[lineIndex];
      if (charIndex === 0) {
        currentLine.className = 'line' + (line.dim ? ' dim' : '');
      }
      if (charIndex < line.text.length) {
        currentLine.textContent = line.text.slice(0, charIndex + 1);
        charIndex++;
        setTimeout(step, 16 + Math.random() * 18);
      } else {
        lineIndex++;
        charIndex = 0;
        if (lineIndex < bootLines.length) {
          currentLine = document.createElement('span');
          currentLine.className = 'line';
          terminalBody.appendChild(currentLine);
          setTimeout(step, 220);
        } else {
          currentLine.appendChild(cursor);
        }
      }
    }
    step();
  }

  if (terminalBody) {
    if (prefersReducedMotion) {
      terminalBody.innerHTML = bootLines
        .map(l => `<span class="line${l.dim ? ' dim' : ''}">${l.text}</span>`)
        .join('');
    } else {
      typeTerminal();
    }
  }

  /* ---------------------------------------------------------
     7. Ambient cursor glow in hero background (fine pointers only)
  --------------------------------------------------------- */
  const bgGlow = document.getElementById('bgGlow');
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  if (bgGlow && hasFinePointer && !prefersReducedMotion) {
    let ticking = false;
    window.addEventListener('mousemove', (e) => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const xPct = (e.clientX / window.innerWidth) * 100;
        const yPct = (e.clientY / window.innerHeight) * 100;
        bgGlow.style.setProperty('--x', `${xPct}%`);
        bgGlow.style.setProperty('--y', `${yPct}%`);
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     8. Copy-to-clipboard on contact rows
  --------------------------------------------------------- */
  document.querySelectorAll('[data-copy]').forEach(btn => {
    const hint = btn.querySelector('.copy-hint');
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(value);
        if (hint) {
          const original = hint.textContent;
          hint.textContent = 'Copied!';
          hint.classList.add('copied');
          setTimeout(() => {
            hint.textContent = original;
            hint.classList.remove('copied');
          }, 1600);
        }
      } catch (err) {
        console.warn('Clipboard copy failed:', err);
      }
    });
  });

  /* ---------------------------------------------------------
     9. Contact form -> opens the user's email client (mailto)
  --------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('cfName').value.trim();
      const email = document.getElementById('cfEmail').value.trim();
      const message = document.getElementById('cfMessage').value.trim();

      if (!name || !email || !message) {
        formStatus.textContent = 'Please fill in every field before sending.';
        formStatus.style.color = '#ff8a8a';
        return;
      }

      const subject = encodeURIComponent(`Portfolio contact from ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
      const mailtoLink = `mailto:satriangrhav@gmail.com?subject=${subject}&body=${body}`;

      window.location.href = mailtoLink;

      formStatus.style.color = '';
      formStatus.textContent = 'Opening your email app to send this message...';
    });
  }

  /* ---------------------------------------------------------
     10. Back-to-top button
  --------------------------------------------------------- */
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

});
