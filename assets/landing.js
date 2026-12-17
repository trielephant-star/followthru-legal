// Landing page behaviour. Phones run only the small parts; GSAP and Lenis load on wide screens, for the day scene.
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Two one-time drawings (tomorrow crossed out, momentum line) start when they come into view.
  const drawn = $$('.turn, .bento .big');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.45 });
    drawn.forEach((el) => io.observe(el));
  } else drawn.forEach((el) => el.classList.add('in'));

  // Phone hero: tap Momo and he hops and says something new.
  const perch = $('.perch');
  if (perch) {
    const lines = ['Five minutes counts. Really.', 'Pick the smallest bit. I’ll start the timer.', 'Messy first draft? My favorite kind.',
      'Missed yesterday? Today’s right here.', 'I used to say “tomorrow” a lot. Look at me now.', 'What’s one small thing we could move today?'];
    const pic = $('img', perch);
    let n = 0, back;
    $('.perch-momo', perch).addEventListener('click', () => {
      $('.perch-says', perch).textContent = lines[n++ % lines.length];
      pic.src = 'momo-happy.svg';
      clearTimeout(back);
      back = setTimeout(() => { pic.src = 'momo.svg'; }, 1400);
      perch.classList.remove('hop');
      void perch.offsetWidth;
      perch.classList.add('hop');
    });
  }

  // Android phones can't use the App Store, so their buttons lead to the beta sign-up.
  if (root.classList.contains('android')) {
    const join = (a, text) => { if (a) { a.href = '#join'; a.textContent = text; } };
    join($('.btn.get'), 'Join the beta');
    join($('.move .btn'), 'Join the Android beta');
  }

  // Example Moves. Written by hand; in the app Momo makes them from your own project.
  const MOVES = {
    creator: {
      15: ['List five questions your viewers keep asking', 'Open your last three posts', 'Copy every question you see', 'Star the one you’ve lived'],
      30: ['Write the first 60 seconds of your next video', 'Say the problem in one line', 'Promise what they’ll get', 'Read it out loud once'],
      60: ['Record one rough take, start to finish', 'Put three bullet points by the camera', 'Film it once without stopping', 'Note the two parts worth redoing'],
    },
    app: {
      15: ['Decide what version one won’t do', 'List every feature idea', 'Keep the three you need to launch', 'Park the rest on a “later” list'],
      30: ['Watch one person use your app', 'Send a friend the link', 'Stay quiet while they try it', 'Write down where they pause'],
      60: ['Make the first screen explain itself', 'Write what the app does in one line', 'Cut everything else on the screen', 'Show it to one person'],
    },
    store: {
      15: ['Rewrite one product title so a stranger gets it', 'Pick your best seller', 'Say what it is and who it’s for', 'Update the listing'],
      30: ['Ask three past buyers why they bought', 'Choose three recent orders', 'Send one short, friendly question', 'Save their exact words'],
      60: ['Photograph one product by a window', 'Clear a small table', 'Take ten shots from three angles', 'Swap in the best one'],
    },
    fresh: {
      15: ['Say your idea in one sentence', 'Name who it’s for', 'Name what it fixes', 'Text it to a friend'],
      30: ['Message three people who have the problem', 'Write down three names', 'Ask how they handle it today', 'Send before you polish it'],
      60: ['Make a one-page version of your idea', 'Headline: what it does', 'Three lines: how it helps', 'One way to say “I want this”'],
    },
  };
  const form = $('#try-form');
  const card = $('.move');
  if (form && card) {
    const boxes = $$('.move li input');
    const say = $('.move-say');
    const face = $('.move-top img');
    const mood = () => {
      const done = boxes.every((b) => b.checked);
      face.src = done ? 'momo-happy.svg' : 'momo.svg';
      say.textContent = done ? 'Move done. Counted!' : `Got ${form.elements.time.value} minutes? Try this one.`;
    };
    form.addEventListener('change', () => {
      const [title, ...steps] = MOVES[form.elements.kind.value][form.elements.time.value];
      $('h3', card).textContent = title;
      $$('li span', card).forEach((s, i) => { s.textContent = steps[i]; });
      boxes.forEach((b) => { b.checked = false; });
      mood();
      card.classList.remove('swap');
      void card.offsetWidth;
      card.classList.add('swap');
    });
    card.addEventListener('change', mood);
  }

  // The day scene: scroll turns morning into night.
  const WIDE = '(min-width: 861px) and (min-height: 620px)';
  const wide = matchMedia(WIDE);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const load = (src) => new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = no;
    document.head.append(s);
  });
  let loading = false;
  async function start() {
    if (loading || still.matches || !wide.matches) return;
    loading = true;
    try {
      await Promise.all([load('assets/vendor/gsap.min.js'), load('assets/vendor/lenis.min.js')]);
      await load('assets/vendor/ScrollTrigger.min.js');
    } catch { root.classList.remove('motion'); return; } // no libraries: the plain stacked version
    const { gsap, ScrollTrigger, Lenis } = window;
    gsap.registerPlugin(ScrollTrigger);

    gsap.matchMedia().add(`${WIDE} and (prefers-reduced-motion: no-preference)`, () => {
      const lenis = new Lenis({ lerp: 0.12, anchors: true });
      const tick = (t) => lenis.raf(t * 1000);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const skies = $$('.sky'), texts = $$('.day .moment-text'), phones = $$('.day .phone');
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: '.day', start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
      });
      tl.fromTo('.sun', { x: '46vw', y: '30vh' }, { x: '62vw', y: '16vh', duration: 1.1 }, 0)
        .to('.sun', { x: '46vw', y: '120vh', duration: 0.9, ease: 'power1.in' }, 1.1)
        .fromTo('.moon', { x: '40vw', y: '115vh' }, { x: '52vw', y: '20vh', duration: 0.9, ease: 'power1.out' }, 1.75)
        .fromTo('.day .run', { strokeDashoffset: 100 }, { strokeDashoffset: 38, duration: 0.8 }, 0.9);
      [0.7, 1.8].forEach((at, i) => {
        tl.to(texts[i], { opacity: 0, y: -30, duration: 0.16 }, at)
          .set(phones[i + 1], { opacity: 1 }, at + 0.17) // instant, so two screens never ghost
          .fromTo(texts[i + 1], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.18 }, at + 0.2);
      });
      // Skies: morning, golden evening, sunset, night.
      tl.to(skies[1], { opacity: 1, duration: 0.4 }, 0.6)
        .to(skies[2], { opacity: 1, duration: 0.3 }, 1.5)
        .to(skies[3], { opacity: 1, duration: 0.3 }, 1.8)
        .to({}, { duration: 0.01 }, 2.9);
      document.fonts.ready.then(() => ScrollTrigger.refresh());
      return () => { gsap.ticker.remove(tick); lenis.destroy(); };
    });
  }
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 200));
  if (document.readyState === 'complete') later(); else addEventListener('load', later);
  wide.addEventListener('change', start);
  still.addEventListener('change', () => { root.classList.toggle('motion', !still.matches); start(); });
})();
