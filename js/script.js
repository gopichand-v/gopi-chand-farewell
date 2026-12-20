(() => {
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-nav");
  const navLinks = [...document.querySelectorAll(".primary-nav a")];
  const sections = [...document.querySelectorAll("main section[id]")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cursorCompanion = document.querySelector(".cursor-companion");
  const closingScene = document.querySelector(".closing-scene");
  const messageForm = document.querySelector(".message-form");
  const messageFormStatus = document.querySelector(".message-form-status");

  if (messageForm && messageFormStatus) {
    const submitButton = messageForm.querySelector(".message-form-submit");

    messageForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!messageForm.reportValidity()) return;

      const controller = new AbortController();
      const requestTimeout = window.setTimeout(() => controller.abort(), 12000);
      submitButton.disabled = true;
      messageFormStatus.textContent = "Sending your message…";
      messageFormStatus.classList.remove("is-error");

      try {
        const response = await fetch(messageForm.dataset.ajaxAction, {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(Object.fromEntries(new FormData(messageForm).entries()))
        });
        const result = await response.json();

        if (!response.ok || String(result.success).toLowerCase() !== "true") {
          throw new Error(result.message || "The message service could not accept your message.");
        }

        messageForm.reset();
        messageFormStatus.textContent = "Message sent. Thank you for reaching out!";
      } catch (error) {
        console.error("Farewell message submission failed:", error);
        messageFormStatus.textContent = controller.signal.aborted
          ? "The message service didn’t respond in time. Your message is still here—please try again later."
          : "Your message couldn’t be sent right now. It’s still here—please try again shortly.";
        messageFormStatus.classList.add("is-error");
      } finally {
        window.clearTimeout(requestTimeout);
        submitButton.disabled = false;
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
