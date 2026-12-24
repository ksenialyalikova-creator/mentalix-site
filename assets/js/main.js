/* ============================================================
   Mentalix — скрипты лендинга
   - шапка (тень при скролле), мобильное меню
   - появление блоков при прокрутке
   - карусель интерфейсов платформы
   - форма заявки (Formspree / mailto-фолбэк)
   ============================================================ */
(function () {
  'use strict';

  /* ---------- НАСТРОЙКИ ФОРМЫ ---------- */
  // Вариант 1 (рекомендуется): Formspree — вставьте сюда ссылку вашей формы,
  // например 'https://formspree.io/f/abcdwxyz' (см. README, раздел «Форма»).
  var FORM_ENDPOINT = '';
  // Вариант 2 (по умолчанию, если FORM_ENDPOINT пуст): откроется почтовый клиент
  // с готовым письмом на этот адрес. Замените на свой e-mail.
  var CONTACT_EMAIL = 'hello@mentalix.ru';

  document.addEventListener('DOMContentLoaded', function () {
    /* ---------- Год в подвале ---------- */
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    /* ---------- Шапка: тень при скролле ---------- */
    var header = document.getElementById('header');
    function onScroll() {
      if (!header) return;
      header.classList.toggle('scrolled', window.scrollY > 8);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Мобильное меню ---------- */
    var burger = document.getElementById('burger');
    var mobileNav = document.getElementById('mobileNav');
    function setMenu(open) {
      if (!burger || !mobileNav) return;
      mobileNav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    }
    if (burger && mobileNav) {
      burger.addEventListener('click', function () {
        setMenu(!mobileNav.classList.contains('open'));
      });
      mobileNav.addEventListener('click', function (e) {
        if (e.target.closest('a')) setMenu(false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setMenu(false);
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth > 960) setMenu(false);
      });
    }

    /* ---------- Появление блоков при прокрутке ---------- */
    var revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && revealEls.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    }

    /* ---------- Карусель интерфейсов платформы ---------- */
    var carousel = document.getElementById('carousel');
    var track = document.getElementById('carouselTrack');
    if (carousel && track) {
      var slides = Array.prototype.slice.call(track.children);
      var total = slides.length;
      var current = 0;
      var dotsWrap = document.getElementById('carDots');
      var prevBtn = document.getElementById('carPrev');
      var nextBtn = document.getElementById('carNext');
      var dots = [];

      if (dotsWrap) {
        slides.forEach(function (_, i) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'car-dot';
          b.setAttribute('aria-label', 'Слайд ' + (i + 1) + ' из ' + total);
          b.addEventListener('click', function () { go(i); });
          dotsWrap.appendChild(b);
          dots.push(b);
        });
      }

      function go(i) {
        current = (i + total) % total;
        track.style.transform = 'translateX(-' + (current * 100) + '%)';
        dots.forEach(function (d, di) {
          d.setAttribute('aria-current', di === current ? 'true' : 'false');
        });
        slides.forEach(function (s, si) {
          s.setAttribute('aria-hidden', si === current ? 'false' : 'true');
          s.inert = si !== current;
        });
      }
      function next() { go(current + 1); }
      function prev() { go(current - 1); }

      if (nextBtn) nextBtn.addEventListener('click', next);
      if (prevBtn) prevBtn.addEventListener('click', prev);

      carousel.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { next(); }
        if (e.key === 'ArrowLeft') { prev(); }
      });

      // Свайпы на тач-устройствах
      var startX = null, startY = null;
      var viewport = carousel.querySelector('.carousel-viewport');
      if (viewport) {
        viewport.addEventListener('touchstart', function (e) {
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
        }, { passive: true });
        viewport.addEventListener('touchend', function (e) {
          if (startX === null) return;
          var dx = e.changedTouches[0].clientX - startX;
          var dy = e.changedTouches[0].clientY - startY;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0) next(); else prev();
          }
          startX = null; startY = null;
        }, { passive: true });
      }

      go(0);
    }

    /* ---------- Форма заявки ---------- */
    var form = document.getElementById('demoForm');
    if (form) {
      var nameInput = document.getElementById('f-name');
      var contactInput = document.getElementById('f-contact');
      var consent1 = document.getElementById('f-consent1');
      var submitBtn = document.getElementById('submitBtn');
      var submitLabel = document.getElementById('submitLabel');
      var statusEl = document.getElementById('formStatus');

      var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-zA-Zа-яА-Я]{2,}$/;

      function setErr(input, errId, show) {
        var err = document.getElementById(errId);
        if (err) err.classList.toggle('show', !!show);
        if (input) input.classList.toggle('invalid', !!show);
      }
      function isContactValid(v) {
        v = v.trim();
        if (!v) return false;
        if (EMAIL_RE.test(v)) return true;
        var digits = v.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 15 && /^[+\d][\d\s\-()]*$/.test(v);
      }
      function validate() {
        var ok = true;
        if (!nameInput.value.trim()) { setErr(nameInput, 'err-name', true); ok = false; } else setErr(nameInput, 'err-name', false);
        if (!isContactValid(contactInput.value)) { setErr(contactInput, 'err-contact', true); ok = false; } else setErr(contactInput, 'err-contact', false);
        if (!consent1.checked) { setErr(consent1, 'err-consent1', true); ok = false; } else setErr(consent1, 'err-consent1', false);
        return ok;
      }
      nameInput.addEventListener('input', function () { if (nameInput.value.trim()) setErr(nameInput, 'err-name', false); });
      contactInput.addEventListener('input', function () { if (isContactValid(contactInput.value)) setErr(contactInput, 'err-contact', false); });
      consent1.addEventListener('change', function () { if (consent1.checked) setErr(consent1, 'err-consent1', false); });

      function showStatus(type, text) {
        if (!statusEl) return;
        statusEl.className = 'form-status ' + type;
        statusEl.textContent = text;
      }
      function setBusy(busy) {
        if (submitBtn) submitBtn.disabled = busy;
        if (submitLabel) submitLabel.textContent = busy ? 'Отправляем…' : 'Запросить демонстрацию';
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();

        // honeypot: если поле заполнено — это бот
        var hp = form.querySelector('input[name="_gotcha"]');
        if (hp && hp.value) return;

        if (!validate()) {
          showStatus('err', 'Пожалуйста, проверьте выделенные поля и попробуйте ещё раз.');
          var firstInvalid = form.querySelector('.invalid');
          if (firstInvalid && firstInvalid.focus) firstInvalid.focus();
          return;
        }

        var payload = {
          name: nameInput.value.trim(),
          company: (document.getElementById('f-company').value || '').trim(),
          contact: contactInput.value.trim(),
          consent_pd: consent1.checked ? 'да' : 'нет',
          consent_marketing: document.getElementById('f-consent2').checked ? 'да' : 'нет',
          page: window.location.href,
          _subject: 'Заявка на демо Mentalix — ' + (nameInput.value.trim() || 'без имени')
        };

        if (FORM_ENDPOINT) {
          setBusy(true);
          if (statusEl) { statusEl.className = 'form-status'; statusEl.textContent = ''; }
          fetch(FORM_ENDPOINT, {
            method: 'POST',
            headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          }).then(function (res) {
            if (res.ok) {
              form.reset();
              showStatus('ok', 'Спасибо! Заявка отправлена — мы свяжемся с вами в ближайшее время.');
            } else {
              showStatus('err', 'Не удалось отправить заявку. Напишите нам, пожалуйста, на ' + CONTACT_EMAIL + '.');
            }
          }).catch(function () {
            showStatus('err', 'Проблема с соединением. Попробуйте ещё раз или напишите на ' + CONTACT_EMAIL + '.');
          }).finally(function () {
            setBusy(false);
          });
        } else {
          // Фолбэк без бэкенда: открываем почтовый клиент с готовым письмом
          var body = [
            'Заявка на демонстрацию платформы Mentalix',
            '',
            'Имя: ' + payload.name,
            'Компания: ' + (payload.company || '—'),
            'Телефон или email: ' + payload.contact,
            'Согласие на обработку данных: ' + payload.consent_pd,
            'Согласие на рекламные материалы: ' + payload.consent_marketing
          ].join('\n');
          var mailto = 'mailto:' + CONTACT_EMAIL +
            '?subject=' + encodeURIComponent(payload._subject) +
            '&body=' + encodeURIComponent(body);
          showStatus('ok', 'Готово: мы открыли ваш почтовый клиент с готовым письмом. Если окно не появилось — напишите нам на ' + CONTACT_EMAIL + '.');
          window.location.href = mailto;
        }
      });
    }
  });
})();
