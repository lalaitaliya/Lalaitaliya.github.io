/* ==========================================================================
   Main Site Interactivity — Navigation, Scroll Reveal, Counters & Video Players
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  // 1. Sticky Header Elevation
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 18);
    }, { passive: true });
  }

  // 2. Mobile Navigation Drawer
  const mobileToggle = document.getElementById('mobile-nav-toggle');
  const navMenu = document.getElementById('primary-nav-menu');
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', function () {
      const isOpen = navMenu.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Scroll Reveal Animations
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('revealed');
    });
  }

  // 4. Interactive YouTube Video Preview -> Embedded Player Loader (Projects Page)
  const videoStages = document.querySelectorAll('.video-stage[data-video-id]');
  videoStages.forEach(function (stage) {
    stage.addEventListener('click', function () {
      if (stage.dataset.loaded === 'true') return;
      const videoId = stage.dataset.videoId;
      const title = stage.dataset.videoTitle || 'Project Video';
      stage.dataset.loaded = 'true';

      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0';
      iframe.title = title;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;

      stage.innerHTML = '';
      stage.appendChild(iframe);
    });
  });
});
