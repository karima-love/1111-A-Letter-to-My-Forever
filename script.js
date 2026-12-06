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

    if (!envelopeStage || !envelope || !letterExperience) {
      return;
    }

    var isOpening = false;
    var prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

    function openEnvelope() {
      if (isOpening) {
        return;
      }
      isOpening = true;
      envelope.setAttribute("aria-expanded", "true");

      if (openBtn) {
        openBtn.disabled = true;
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
  });
})();