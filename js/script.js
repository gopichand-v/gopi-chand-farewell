(() => {
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-nav");
  const navLinks = [...document.querySelectorAll(".primary-nav a")];
  const sections = [...document.querySelectorAll("main section[id]")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cursorCompanion = document.querySelector(".cursor-companion");
  const closingScene = document.querySelector(".closing-scene");
  const messageForm = document.querySelector(".message-form");
  const messageSubmitFrame = document.querySelector("#message-submit-frame");
  const messageFormStatus = document.querySelector(".message-form-status");

  if (messageForm && messageSubmitFrame && messageFormStatus) {
    const submitButton = messageForm.querySelector(".message-form-submit");
    const submissionIdInput = messageForm.querySelector('input[name="submissionId"]');
    let activeSubmissionId = "";
    let submissionPending = false;
    let submissionTimeout;

    const createSubmissionId = () => {
      if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
      }
      return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    };

    submissionIdInput.value = createSubmissionId();

    messageForm.addEventListener("submit", (event) => {
      if (submissionPending) {
        event.preventDefault();
        return;
      }

      activeSubmissionId = createSubmissionId();
      submissionIdInput.value = activeSubmissionId;
      submissionPending = true;
      window.clearTimeout(submissionTimeout);
      submitButton.disabled = true;
      messageFormStatus.textContent = "Sending your message…";
      messageFormStatus.classList.remove("is-error");

      submissionTimeout = window.setTimeout(() => {
        if (!submissionPending) return;
        submissionPending = false;
        submitButton.disabled = false;
        messageFormStatus.textContent = "No confirmation came back. Check your inbox before retrying; your message is still here.";
        messageFormStatus.classList.add("is-error");
      }, 20000);
    });

    window.addEventListener("message", (event) => {
      const isAppsScriptResponse = /^https:\/\/(?:[^/]+\.)?script\.googleusercontent\.com$|^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/i.test(event.origin);
      if (
        (event.source !== messageSubmitFrame.contentWindow && !isAppsScriptResponse)
        || !submissionPending
      ) {
        return;
      }

      const result = event.data;
      if (
        !result
        || result.source !== "tcs-farewell-message"
        || result.submissionId !== activeSubmissionId
      ) {
        return;
      }

      window.clearTimeout(submissionTimeout);
      submissionPending = false;
      submitButton.disabled = false;
      submissionIdInput.value = createSubmissionId();

      if (result.ok === true) {
        messageForm.reset();
        submissionIdInput.value = createSubmissionId();
        messageFormStatus.textContent = result.message || "Message sent. Thank you for reaching out!";
        messageFormStatus.classList.toggle("is-error", result.notificationSent === false);
      } else {
        messageFormStatus.textContent = result.message || "Your message couldn’t be sent. It’s still here—please try again shortly.";
        messageFormStatus.classList.add("is-error");
      }
    });
  }

  const closeMenu = () => {
    if (!menuToggle || !navigation) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    navigation.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  };

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
      navigation.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
    });

    navLinks.forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 640) closeMenu();
    });
  }

  if (cursorCompanion) {
    let lastPointerX = null;
    let lastPointerY = null;

    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
    const moveCompanion = (clientX, clientY) => {
      const halfWidth = cursorCompanion.offsetWidth / 2;
      const halfHeight = cursorCompanion.offsetHeight / 2;
      const x = clamp(clientX + 42, halfWidth + 8, window.innerWidth - halfWidth - 8);
      const y = clamp(clientY + 26, halfHeight + 8, window.innerHeight - halfHeight - 8);
      cursorCompanion.style.setProperty("--companion-x", `${x}px`);
      cursorCompanion.style.setProperty("--companion-y", `${y}px`);
    };
    const followPointer = (event) => {
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      const overContent = event.target instanceof Element
        && event.target.closest("p, h1, h2, h3, a, button, .name-chip, .hero-caption, .timeline-date, .timeline-card, .manager-shared-message, .csr-signoff, .name-list, .team-message-inner, .letter-card, .letter-topline, .next-chapter-card, .manager-card, .closing-content, .closing-signoff, .closing-footer, .team-network");
      cursorCompanion.classList.toggle("is-over-content", Boolean(overContent));
      moveCompanion(lastPointerX, lastPointerY);
    };
    const keepInsideViewport = () => {
      if (lastPointerX !== null && lastPointerY !== null) {
        moveCompanion(lastPointerX, lastPointerY);
      }
    };

    window.addEventListener("pointermove", followPointer, { passive: true });
    window.addEventListener("resize", keepInsideViewport);
  }

  document.querySelectorAll(".people-group-trigger").forEach((trigger) => {
    const message = document.getElementById(trigger.getAttribute("aria-controls"));

    trigger.addEventListener("click", () => {
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!isExpanded));
      message.setAttribute("aria-hidden", String(isExpanded));
      message.classList.toggle("is-open", !isExpanded);
    });
  });

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          if (entry.target === closingScene) entry.target.classList.add("is-playing");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => {
      item.classList.add("is-visible");
      if (item === closingScene) item.classList.add("is-playing");
    });
  }

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const currentId = entry.target.id;
        navLinks.forEach((link) => {
          if (link.getAttribute("href") === `#${currentId}`) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach((section) => sectionObserver.observe(section));
  }
})();
