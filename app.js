/* ==========================================================================
   MAIN INTERACTIVE EXPERIENCE ORCHESTRATION
   - Cinematic Intro Transition & Audio Initiation
   - 3D Wax-Sealed Envelope & Fountain-Pen Handwriting Reveal
   - Real-Time Love Counter Since 28.08.2023 & 2027 Countdown
   - Interactive Story Scenes, Promises Constellation & Sky Lantern Finale
   ========================================================================== */

(function () {
  'use strict';

  const RELATIONSHIP_START = new Date(2023, 7, 28, 0, 0, 0); // 28 August 2023 (Month is 0-indexed)
  const NEW_YEAR_2027 = new Date(2027, 0, 1, 0, 0, 0); // 1 January 2027 00:00:00 local

  const PROMISES = [
    {
      title: 'I. Promise of Presence',
      body: '“I promise to be truly present — putting the world on pause whenever you need my arms, my ears, or my undivided heart.”'
    },
    {
      title: 'II. Promise of Laughter',
      body: '“I promise to keep making you laugh until your cheeks ache, even on the longest, most ordinary days of 2027.”'
    },
    {
      title: 'III. Promise of Patience',
      body: '“I promise gentle patience when life gets loud — choosing understanding over pride, and us over everything else.”'
    },
    {
      title: 'IV. Promise of Devotion',
      body: '“I promise to love you louder in quiet daily care than in grand speeches, every morning and every midnight of this new year.”'
    },
    {
      title: 'V. Promise of Adventure',
      body: '“I promise new memories, fearless smiles, and celebrating every dream you chase in 2027 like it is my very own.”'
    },
    {
      title: 'VI. Promise of Forever',
      body: '“I promise that my favorite place to stand — today, in 2027, and in every year after — will always be right beside you.”'
    }
  ];

  // Utility: pad 2 digits
  function pad2(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  // Exact calendar diff from startDate to now
  function computeCalendarDiff(start, end) {
    if (end <= start) {
      return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, totalDays: 0 };
    }

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();
    let hours = end.getHours() - start.getHours();
    let minutes = end.getMinutes() - start.getMinutes();
    let seconds = end.getSeconds() - start.getSeconds();

    if (seconds < 0) {
      seconds += 60;
      minutes--;
    }
    if (minutes < 0) {
      minutes += 60;
      hours--;
    }
    if (hours < 0) {
      hours += 24;
      days--;
    }
    if (days < 0) {
      const prevMonthDays = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
      days += prevMonthDays;
      months--;
    }
    if (months < 0) {
      months += 12;
      years--;
    }

    const totalDays = Math.floor((end.getTime() - start.getTime()) / 86400000);
    return { years, months, days, hours, minutes, seconds, totalDays };
  }

  document.addEventListener('DOMContentLoaded', () => {
    const AudioEngine = window.LoveAudio;
    const CanvasEngine = window.CinemaCanvas;

    /* ----------------------------------------------------------------------
       1. MUSIC CONTROL SYNC
    ---------------------------------------------------------------------- */
    const audioToggleBtn = document.getElementById('audio-toggle-btn');
    const audioStatusLabel = document.getElementById('audio-status-label');

    function syncAudioUI(state) {
      if (!audioToggleBtn || !audioStatusLabel) return;
      const isPlaying = state.isStarted && !state.isMuted;
      audioToggleBtn.classList.toggle('is-muted', !isPlaying);
      audioToggleBtn.setAttribute('aria-pressed', String(isPlaying));
      audioStatusLabel.textContent = isPlaying ? 'Melody On' : 'Music Off';
    }

    if (AudioEngine) {
      AudioEngine.onStateChange(syncAudioUI);
      if (audioToggleBtn) {
        audioToggleBtn.addEventListener('click', () => {
          AudioEngine.toggle();
        });
      }
    }

    /* ----------------------------------------------------------------------
       2. CINEMATIC INTRODUCTION & SMOOTH TRANSITION
    ---------------------------------------------------------------------- */
    const introOverlay = document.getElementById('intro-overlay');
    const openSurpriseBtn = document.getElementById('open-surprise-btn');
    const storyMain = document.getElementById('story-main');
    const replayIntroBtn = document.getElementById('replay-intro-btn');

    function enterStoryExperience(triggerEvent) {
      if (triggerEvent && CanvasEngine) {
        const rect = openSurpriseBtn.getBoundingClientRect();
        CanvasEngine.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, {
          count: 42,
          spread: 6.2,
          includeHearts: true
        });
      }

      if (AudioEngine) {
        AudioEngine.start().then((started) => {
          if (started) {
            setTimeout(() => AudioEngine.playRevealFlourish(), 180);
          }
        });
      }

      if (introOverlay) {
        introOverlay.classList.add('is-dissolving');
      }
      document.body.classList.remove('is-intro-locked');
      if (storyMain) {
        storyMain.setAttribute('aria-hidden', 'false');
      }

      window.scrollTo({ top: 0, behavior: 'auto' });

      // Trigger scroll observer reveal for immediately visible sections
      setTimeout(() => {
        triggerVisibleReveals();
      }, 320);
    }

    if (openSurpriseBtn) {
      openSurpriseBtn.addEventListener('click', enterStoryExperience);
    }

    if (replayIntroBtn) {
      replayIntroBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => {
          if (introOverlay) {
            introOverlay.classList.remove('is-dissolving');
          }
          document.body.classList.add('is-intro-locked');
          if (storyMain) {
            storyMain.setAttribute('aria-hidden', 'true');
          }
        }, 420);
      });
    }

    /* ----------------------------------------------------------------------
       3. SCROLL REVEAL & CHAPTER NAVIGATION
    ---------------------------------------------------------------------- */
    const revealItems = Array.from(document.querySelectorAll('.reveal-item'));
    const navDots = Array.from(document.querySelectorAll('.chapter-nav__dot'));
    const sectionBlocks = Array.from(document.querySelectorAll('.section-block'));

    function triggerVisibleReveals() {
      const vh = window.innerHeight || 800;
      revealItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.92) {
          el.classList.add('is-visible');
        }
      });
    }

    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      );
      revealItems.forEach((el) => revealObserver.observe(el));

      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute('id');
              navDots.forEach((dot) => {
                dot.classList.toggle('is-active', dot.dataset.target === id);
              });
            }
          });
        },
        { threshold: 0.4 }
      );
      sectionBlocks.forEach((sec) => sectionObserver.observe(sec));
    } else {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    }

    /* ----------------------------------------------------------------------
       4. INTERACTIVE ENVELOPE & HANDWRITTEN INK REVEAL
    ---------------------------------------------------------------------- */
    const envelopeWrapper = document.getElementById('envelope-wrapper');
    const waxSeal = document.getElementById('wax-seal');
    const letterPaperShell = document.getElementById('letter-paper-shell');
    const letterBody = document.getElementById('letter-body');
    const inkNibIndicator = document.getElementById('ink-nib-indicator');
    const replayLetterBtn = document.getElementById('replay-letter-btn');
    const instantLetterBtn = document.getElementById('instant-letter-btn');

    let envelopeOpened = false;
    let letterCharSpans = [];
    let handwriteTimer = null;
    let handwriteIndex = 0;

    function prepareHandwritingSpans() {
      if (!letterBody || letterCharSpans.length > 0) return;

      function wrapNodeChars(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          let normalized = node.textContent.replace(/\s+/g, ' ');
          if (!node.previousSibling) normalized = normalized.replace(/^\s+/, '');
          if (!node.nextSibling) normalized = normalized.replace(/\s+$/, '');
          if (!normalized) {
            node.textContent = '';
            return;
          }
          const frag = document.createDocumentFragment();
          for (const ch of normalized) {
            const span = document.createElement('span');
            span.className = 'hw-char';
            span.textContent = ch;
            frag.appendChild(span);
            letterCharSpans.push(span);
          }
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          // Keep decorative heart flourish intact, reveal alongside signature
          if (node.classList.contains('letter-heart-flourish')) {
            node.classList.add('hw-char');
            letterCharSpans.push(node);
            return;
          }
          const children = Array.from(node.childNodes);
          children.forEach(wrapNodeChars);
        }
      }

      const targets = Array.from(letterBody.querySelectorAll('[data-handwrite]'));
      targets.forEach((el) => wrapNodeChars(el));
    }

    function stopHandwritingTimer() {
      if (handwriteTimer) {
        clearTimeout(handwriteTimer);
        handwriteTimer = null;
      }
      letterCharSpans.forEach((s) => s.classList.remove('is-current'));
      if (inkNibIndicator) inkNibIndicator.classList.remove('is-active');
    }

    function revealAllLetterInstantly() {
      prepareHandwritingSpans();
      stopHandwritingTimer();
      letterCharSpans.forEach((s) => s.classList.add('is-written'));
      handwriteIndex = letterCharSpans.length;
    }

    function startHandwritingReveal() {
      prepareHandwritingSpans();
      stopHandwritingTimer();

      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        revealAllLetterInstantly();
        return;
      }

      letterCharSpans.forEach((s) => {
        s.classList.remove('is-written', 'is-current');
      });
      handwriteIndex = 0;

      if (inkNibIndicator) inkNibIndicator.classList.add('is-active');

      function step() {
        if (handwriteIndex > 0 && letterCharSpans[handwriteIndex - 1]) {
          letterCharSpans[handwriteIndex - 1].classList.remove('is-current');
        }

        if (handwriteIndex >= letterCharSpans.length) {
          if (inkNibIndicator) inkNibIndicator.classList.remove('is-active');
          if (AudioEngine) AudioEngine.playChime(5);
          return;
        }

        const span = letterCharSpans[handwriteIndex];
        span.classList.add('is-written', 'is-current');
        const ch = span.textContent;
        handwriteIndex++;

        let delay = 21;
        if (ch === ' ') delay = 8;
        else if (ch === ',' || ch === '—') delay = 95;
        else if (ch === '.' || ch === '?' || ch === '!') delay = 140;

        handwriteTimer = setTimeout(step, delay);
      }

      handwriteTimer = setTimeout(step, 320);
    }

    function openEnvelope() {
      if (envelopeOpened || !envelopeWrapper) return;
      envelopeOpened = true;
      envelopeWrapper.setAttribute('aria-expanded', 'true');
      envelopeWrapper.classList.add('is-opening');

      if (CanvasEngine && waxSeal) {
        const rect = waxSeal.getBoundingClientRect();
        CanvasEngine.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, {
          count: 34,
          spread: 5.2,
          includeHearts: true
        });
      }

      if (AudioEngine) {
        AudioEngine.playChime(2);
      }

      setTimeout(() => {
        envelopeWrapper.classList.add('is-vanished');
        if (letterPaperShell) {
          letterPaperShell.hidden = false;
          startHandwritingReveal();
          letterPaperShell.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 980);
    }

    if (envelopeWrapper) {
      envelopeWrapper.addEventListener('click', openEnvelope);
      envelopeWrapper.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openEnvelope();
        }
      });
    }

    if (replayLetterBtn) {
      replayLetterBtn.addEventListener('click', startHandwritingReveal);
    }

    if (instantLetterBtn) {
      instantLetterBtn.addEventListener('click', revealAllLetterInstantly);
    }

    /* ----------------------------------------------------------------------
       5. LIVE LOVE TIMEPIECE SINCE 28.08.2023 & NEW YEAR 2027 COUNTDOWN
    ---------------------------------------------------------------------- */
    const cntYears = document.getElementById('cnt-years');
    const cntMonths = document.getElementById('cnt-months');
    const cntDays = document.getElementById('cnt-days');
    const cntHours = document.getElementById('cnt-hours');
    const cntMinutes = document.getElementById('cnt-minutes');
    const cntSeconds = document.getElementById('cnt-seconds');
    const totalDaysNote = document.getElementById('total-days-note');

    const nyCountdownBox = document.getElementById('newyear-countdown');
    const nyClock = document.getElementById('ny-clock');
    let hasTriggeredMidnightFireworks = false;

    function updateClocks() {
      const now = new Date();

      // Relationship duration since 28.08.2023
      const diff = computeCalendarDiff(RELATIONSHIP_START, now);
      if (cntYears) cntYears.textContent = String(diff.years);
      if (cntMonths) cntMonths.textContent = String(diff.months);
      if (cntDays) cntDays.textContent = String(diff.days);
      if (cntHours) cntHours.textContent = pad2(diff.hours);
      if (cntMinutes) cntMinutes.textContent = pad2(diff.minutes);
      if (cntSeconds) cntSeconds.textContent = pad2(diff.seconds);
      if (totalDaysNote) {
        totalDaysNote.textContent = `That is ${diff.totalDays.toLocaleString()} unforgettable days of loving you — and forever more to go.`;
      }

      // Countdown to New Year 2027
      if (nyCountdownBox && nyClock) {
        const msLeft = NEW_YEAR_2027.getTime() - now.getTime();
        if (msLeft <= 0) {
          const label = nyCountdownBox.querySelector('.newyear-countdown__label');
          if (label) label.textContent = 'WELCOME TO OUR NEW CHAPTER';
          nyClock.textContent = '✨ 2027 IS HERE ✨';

          if (!hasTriggeredMidnightFireworks && !document.body.classList.contains('is-intro-locked')) {
            hasTriggeredMidnightFireworks = true;
            if (CanvasEngine) CanvasEngine.startFireworkShow(12);
          }
        } else {
          const totalSecs = Math.floor(msLeft / 1000);
          const d = Math.floor(totalSecs / 86400);
          const h = Math.floor((totalSecs % 86400) / 3600);
          const m = Math.floor((totalSecs % 3600) / 60);
          const s = totalSecs % 60;
          nyClock.textContent = d > 0
            ? `${d}d : ${pad2(h)}h : ${pad2(m)}m : ${pad2(s)}s`
            : `${pad2(h)} : ${pad2(m)} : ${pad2(s)}`;
        }
      }
    }

    updateClocks();
    setInterval(updateClocks, 1000);

    /* ----------------------------------------------------------------------
       6. INTERACTIVE STORY SCENE CARDS
    ---------------------------------------------------------------------- */
    const sceneCards = Array.from(document.querySelectorAll('.scene-card'));
    sceneCards.forEach((card, idx) => {
      function toggleCard() {
        const expanded = card.classList.toggle('is-expanded');
        card.setAttribute('aria-expanded', String(expanded));
        const cue = card.querySelector('.scene-card__cue');
        if (cue) {
          cue.textContent = expanded ? 'Close memory ▴' : 'Tap to read the memory ▾';
        }
        if (expanded) {
          if (AudioEngine) AudioEngine.playChime(idx);
          if (CanvasEngine) {
            const rect = card.getBoundingClientRect();
            CanvasEngine.burstAt(rect.left + rect.width / 2, rect.top + 48, {
              count: 16,
              spread: 3.4,
              includeHearts: true
            });
          }
        }
      }

      card.addEventListener('click', toggleCard);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleCard();
        }
      });
    });

    /* ----------------------------------------------------------------------
       7. CONSTELLATION OF 6 PROMISES FOR 2027
    ---------------------------------------------------------------------- */
    const starNodes = Array.from(document.querySelectorAll('.star-node'));
    const constellationEdges = Array.from(document.querySelectorAll('.c-edge'));
    const promiseCounter = document.getElementById('promise-counter');
    const promiseTitle = document.getElementById('promise-title');
    const promiseBody = document.getElementById('promise-body');

    const litStars = new Set();

    function updateConstellationEdges() {
      constellationEdges.forEach((edge) => {
        const [a, b] = edge.dataset.edge.split('-').map(Number);
        if (litStars.has(a) && litStars.has(b)) {
          edge.classList.add('is-lit');
        }
      });
    }

    starNodes.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.star);
        const alreadyLit = litStars.has(idx);
        litStars.add(idx);

        starNodes.forEach((node) => node.classList.remove('is-active'));
        btn.classList.add('is-lit', 'is-active');
        btn.setAttribute('aria-pressed', 'true');

        updateConstellationEdges();

        const promise = PROMISES[idx];
        if (promiseTitle && promiseBody && promiseCounter && promise) {
          promiseTitle.textContent = promise.title;
          promiseBody.textContent = promise.body;
          if (litStars.size === PROMISES.length) {
            promiseCounter.textContent = '✦ All 6 stars illuminated — Our 2027 Heart Is Complete ✦';
          } else {
            promiseCounter.textContent = `${litStars.size} of ${PROMISES.length} stars illuminated`;
          }
        }

        if (AudioEngine) AudioEngine.playChime(idx);

        if (CanvasEngine) {
          const rect = btn.getBoundingClientRect();
          CanvasEngine.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, {
            count: !alreadyLit && litStars.size === PROMISES.length ? 40 : 20,
            spread: 4.5,
            includeHearts: true
          });
        }
      });
    });

    /* ----------------------------------------------------------------------
       8. FINALE: FLOATING SKY LANTERN WISH & FIREWORKS
    ---------------------------------------------------------------------- */
    const wishInput = document.getElementById('wish-input');
    const releaseLanternBtn = document.getElementById('release-lantern-btn');
    const lanternFeedback = document.getElementById('lantern-feedback');
    const celebrateFireworksBtn = document.getElementById('celebrate-fireworks-btn');

    function releaseWishLantern() {
      const rawWish = wishInput ? wishInput.value.trim() : '';
      const finalWish = rawWish || 'Forever hand in hand through 2027 ❤️';

      if (CanvasEngine) {
        CanvasEngine.launchLantern(finalWish);
        if (releaseLanternBtn) {
          const rect = releaseLanternBtn.getBoundingClientRect();
          CanvasEngine.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, {
            count: 22,
            spread: 4.0,
            includeHearts: true
          });
        }
      }

      if (AudioEngine) AudioEngine.playChime(4);

      if (lanternFeedback) {
        lanternFeedback.textContent = `Your lantern is rising into the 2027 sky: “${finalWish}”`;
      }
      if (wishInput) wishInput.value = '';
    }

    if (releaseLanternBtn) {
      releaseLanternBtn.addEventListener('click', releaseWishLantern);
    }
    if (wishInput) {
      wishInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          releaseWishLantern();
        }
      });
    }

    if (celebrateFireworksBtn) {
      celebrateFireworksBtn.addEventListener('click', () => {
        if (CanvasEngine) {
          CanvasEngine.startFireworkShow(16);
        }
        if (AudioEngine) {
          AudioEngine.playRevealFlourish();
        }
      });
    }
  });
})();
