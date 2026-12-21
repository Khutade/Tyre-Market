/* TyreMarket - scroll reveal, count-up and header shadow.
   Add before </body>:  <script src="animations.js" defer></script>
   No markup changes are needed: the script finds the elements by
   their existing class names. If JavaScript is off, or the visitor
   prefers reduced motion, the page simply shows as normal. */
(function () {
    'use strict';

    var header = document.querySelector('.site-header');

    /* ---- Header shadow once the page has scrolled a little ---- */
    if (header) {
        var onScroll = function () {
            header.classList.toggle('is-scrolled', window.scrollY > 8);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;

    /* ---- Count-up numbers: "7 lakh+", "80,000+" ---- */
    var counters = [];
    document.querySelectorAll('.stat-number').forEach(function (el) {
        var text = el.textContent.trim();
        var m = text.match(/^([\d][\d,]*(?:\.\d+)?)(.*)$/);
        if (!m) return;
        var decimals = (m[1].split('.')[1] || '').length;
        var counter = {
            el: el,
            final: text,
            target: parseFloat(m[1].replace(/,/g, '')),
            suffix: m[2],
            grouped: m[1].indexOf(',') !== -1,
            decimals: decimals
        };
        counters.push(counter);
        el._counter = counter;
        el.textContent = format(counter, 0);
    });

    function format(c, value) {
        var n = c.grouped
            ? value.toLocaleString('en-IN', { maximumFractionDigits: c.decimals, minimumFractionDigits: c.decimals })
            : value.toFixed(c.decimals);
        return n + c.suffix;
    }

    function countUp(c) {
        var start = null, duration = 1400;
        c.el.style.fontVariantNumeric = 'tabular-nums';
        function step(ts) {
            if (start === null) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            if (p < 1) {
                c.el.textContent = format(c, c.target * eased);
                requestAnimationFrame(step);
            } else {
                c.el.textContent = c.final;          /* exact original text */
                c.el.style.fontVariantNumeric = '';
            }
        }
        requestAnimationFrame(step);
    }

    /* ---- Scroll reveal ---- */
    var targets = document.querySelectorAll([
        '.section-head',
        '.stat',
        '.product-card',
        '.how-head',
        '.how-image',
        '.how-step',
        '.get-started-text > *',
        '.form-card',
        '.checklist li'
    ].join(','));

    var io = new IntersectionObserver(function (entries) {
        var shown = 0;
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var el = entry.target;
            io.unobserve(el);

            el.style.setProperty('--reveal-delay', Math.min(shown, 5) * 90 + 'ms');
            shown++;
            el.classList.add('is-visible');

            var counterEl = el.querySelector && el.querySelector('.stat-number');
            if (counterEl && counterEl._counter) countUp(counterEl._counter);

            /* Once the reveal has finished, hand the element back to the normal
               hover transitions (otherwise hover would use the slow reveal timing). */
            var done = function () {
                el.classList.remove('reveal', 'is-visible');
                el.style.removeProperty('--reveal-delay');
            };
            var cleaned = false;
            var cleanup = function (ev) {
                if (cleaned || (ev && (ev.target !== el || ev.propertyName !== 'opacity'))) return;
                cleaned = true;
                el.removeEventListener('transitionend', cleanup);
                done();
            };
            el.addEventListener('transitionend', cleanup);
            setTimeout(cleanup, 2200);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    targets.forEach(function (el) {
        el.classList.add('reveal');
        io.observe(el);
    });
})();
