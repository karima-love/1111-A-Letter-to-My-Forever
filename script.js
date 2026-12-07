(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var envelopeStage = document.getElementById("envelope-stage");
    var envelope = document.getElementById("envelope");
    var openBtn = document.getElementById("open-letter-btn");
    var letterExperience = document.getElementById("letter-experience");
    var continueBtn = document.getElementById("continue-reading-btn");
    var continueWrap = continueBtn ? continueBtn.parentElement : null;
    var foreverSection = document.getElementById("forever-section");
    var revealBlocks = Array.prototype.slice.call(
      document.querySelectorAll("[data-reveal]")
    );

    var bgMusic = document.getElementById("bg-music");
    var musicToggle = document.getElementById("music-toggle");
    var musicLabel = musicToggle ? musicToggle.querySelector(".music-label") : null;

    if (!envelopeStage || !envelope || !letterExperience) {
      return;
    }

    var isOpening = false;
    var fadeTimer = null;
    var isMusicPlaying = false;
    var userPausedMusic = false;
    var targetVolume = 0.5;
    var prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* =========================================================
       BACKGROUND MUSIC CONTROLS
       ========================================================= */
    function clearFadeTimer() {
      if (fadeTimer) {
        window.clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }

    function fadeAudio(toVolume, durationMs, onComplete) {
      if (!bgMusic) {
        return;
      }
      clearFadeTimer();

      var steps = 25;
      var stepTime = Math.max(15, Math.floor(durationMs / steps));
      var startVolume = bgMusic.volume;
      var delta = (toVolume - startVolume) / steps;
      var currentStep = 0;

      fadeTimer = window.setInterval(function () {
        currentStep += 1;
        var nextVolume = startVolume + delta * currentStep;
        bgMusic.volume = Math.min(1, Math.max(0, nextVolume));

        if (currentStep >= steps) {
          clearFadeTimer();
          bgMusic.volume = toVolume;
          if (onComplete) {
            onComplete();
          }
        }
      }, stepTime);
    }

    function updateMusicUI(playing) {
      isMusicPlaying = playing;
      if (!musicToggle) {
        return;
      }
      musicToggle.classList.toggle("is-playing", playing);
      musicToggle.setAttribute("aria-pressed", playing ? "true" : "false");
      if (musicLabel) {
        musicLabel.textContent = playing ? "إيقاف الصوت" : "اسمعي الأغنية";
      }
    }

    function startMusic(durationMs) {
      if (!bgMusic || isMusicPlaying) {
        return;
      }
      clearFadeTimer();
      bgMusic.volume = 0;

      var playPromise = bgMusic.play();

      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(function () {
            if (userPausedMusic) {
              bgMusic.pause();
              updateMusicUI(false);
              return;
            }
            updateMusicUI(true);
            fadeAudio(targetVolume, durationMs || 1800);
          })
          .catch(function () {
            updateMusicUI(false);
          });
      } else {
        updateMusicUI(true);
        fadeAudio(targetVolume, durationMs || 1800);
      }
    }

    function stopMusic(durationMs) {
      if (!bgMusic) {
        return;
      }
      updateMusicUI(false);
      fadeAudio(0, durationMs || 450, function () {
        if (!isMusicPlaying) {
          bgMusic.pause();
        }
      });
    }

    /* Keep toggle synced if the phone OS pauses audio (e.g., call or screen lock) */
    if (bgMusic) {
      bgMusic.addEventListener("pause", function () {
        if (isMusicPlaying) {
          clearFadeTimer();
          updateMusicUI(false);
        }
      });
    }

    /* =========================================================
       READING REVEAL & SCROLLING
       ========================================================= */
    function scrollToTopQuietly() {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      } catch (err) {
        window.scrollTo(0, 0);
      }
    }

    function revealAllImmediately() {
      revealBlocks.forEach(function (block) {
        block.classList.add("is-visible");
      });
    }

    function initReadingReveal() {
      if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        revealAllImmediately();
        return;
      }

      var initialStaggerCount = 0;

      var observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) {
              return;
            }

            var target = entry.target;
            var delay = 0;

            if (initialStaggerCount < 4) {
              delay = initialStaggerCount * 170;
              initialStaggerCount += 1;
            }

            window.setTimeout(function () {
              target.classList.add("is-visible");
            }, delay);

            obs.unobserve(target);
          });
        },
        {
          root: null,
          rootMargin: "0px 0px -8% 0px",
          threshold: 0.12
        }
      );

      revealBlocks.forEach(function (block) {
        observer.observe(block);
      });

      /* Gently soften the continue button once the ending sheet is in view */
      if (foreverSection && continueWrap) {
        var endingObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                continueWrap.classList.add("is-reached");
              }
            });
          },
          { threshold: 0.2 }
        );
        endingObserver.observe(foreverSection);
      }
    }

    function enterReadingExperience() {
      envelopeStage.classList.add("is-hidden");
      letterExperience.classList.remove("is-hidden");
      scrollToTopQuietly();

      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          letterExperience.classList.add("is-unfolded");
          initReadingReveal();
        });
      });
    }

    /* =========================================================
       ENVELOPE OPENING SEQUENCE
       ========================================================= */
    function openEnvelope() {
      if (isOpening) {
        return;
      }
      isOpening = true;
      envelope.setAttribute("aria-expanded", "true");

      if (openBtn) {
        openBtn.disabled = true;
      }

      /* Start music gently right on the user's envelope tap/click */
      if (!isMusicPlaying && !userPausedMusic) {
        startMusic(2000);
      }

      if (prefersReducedMotion) {
        enterReadingExperience();
        return;
      }

      /* 1. Wax seal reacts subtly */
      envelope.classList.add("is-seal-pressed");

      /* 2. Top flap opens smoothly */
      window.setTimeout(function () {
        envelope.classList.remove("is-seal-pressed");
        envelope.classList.add("is-flap-open");
      }, 280);

      /* 3. Layer opened flap behind the letter paper mid-turn */
      window.setTimeout(function () {
        envelope.classList.add("is-flap-behind");
      }, 650);

      /* 4. Folded letter glides smoothly out of the envelope */
      window.setTimeout(function () {
        envelope.classList.add("is-letter-rising");
      }, 780);

      /* 5. Envelope stage fades away gracefully */
      window.setTimeout(function () {
        envelopeStage.classList.add("is-exiting");
      }, 1580);

      /* 6. Unfold full letter reading view */
      window.setTimeout(function () {
        enterReadingExperience();
      }, 2250);
    }

    /* Envelope click / tap */
    envelope.addEventListener("click", openEnvelope);

    /* Keyboard support for accessibility */
    envelope.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openEnvelope();
      }
    });

    /* "Open your letter" prompt click */
    if (openBtn) {
      openBtn.addEventListener("click", openEnvelope);
    }

    /* "كملي قراءة الجواب" smooth scroll to the ending sheet */
    if (continueBtn && foreverSection) {
      continueBtn.addEventListener("click", function () {
        var behavior = prefersReducedMotion ? "auto" : "smooth";
        foreverSection.scrollIntoView({ behavior: behavior, block: "start" });
      });
    }

    /* Manual Play / Pause Toggle */
    if (bgMusic && musicToggle) {
      musicToggle.addEventListener("click", function () {
        if (!isMusicPlaying) {
          userPausedMusic = false;
          startMusic(1200);
        } else {
          userPausedMusic = true;
          stopMusic(450);
        }
      });
    }
  });
})();
