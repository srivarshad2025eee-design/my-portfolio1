const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());

const canvas = document.querySelector("#network-canvas");

if (canvas) {
  const context = canvas.getContext("2d");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (context) {
    let points = [];
    let width = 0;
    let height = 0;
    let frameId = 0;

    const makePoints = () => {
      const count = Math.min(115, Math.max(38, Math.floor((width * height) / 8200)));
      points = Array.from({ length: count }, () => {
        const tone = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.24,
          color: tone < 0.07 ? "lime" : tone < 0.3 ? "purple" : "white",
        };
      });
    };

    const drawNetwork = (movePoints) => {
      context.clearRect(0, 0, width, height);

      points.forEach((point, index) => {
        if (movePoints) {
          point.x += point.vx;
          point.y += point.vy;
          if (point.x < 0 || point.x > width) point.vx *= -1;
          if (point.y < 0 || point.y > height) point.vy *= -1;
        }

        for (let nextIndex = index + 1; nextIndex < points.length; nextIndex += 1) {
          const nextPoint = points[nextIndex];
          const distance = Math.hypot(point.x - nextPoint.x, point.y - nextPoint.y);
          if (distance < 135) {
            const opacity = (1 - distance / 135) * 0.32;
            context.strokeStyle = `rgba(139, 0, 255, ${opacity})`;
            context.lineWidth = 0.65;
            context.beginPath();
            context.moveTo(point.x, point.y);
            context.lineTo(nextPoint.x, nextPoint.y);
            context.stroke();
          }
        }

        context.fillStyle = {
          lime: "rgba(200, 255, 0, .85)",
          purple: "rgba(139, 0, 255, .74)",
          white: "rgba(255, 255, 255, .58)",
        }[point.color];
        context.beginPath();
        context.arc(point.x, point.y, point.color === "lime" ? 1.8 : 1.25, 0, Math.PI * 2);
        context.fill();
      });
    };

    const animate = () => {
      drawNetwork(true);
      if (!motionPreference.matches) frameId = window.requestAnimationFrame(animate);
    };

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      makePoints();
      window.cancelAnimationFrame(frameId);
      animate();
    };

    window.addEventListener("resize", resizeCanvas);
    motionPreference.addEventListener("change", resizeCanvas);
    resizeCanvas();
  }
}

const projectTrack = document.querySelector("#project-track");

if (projectTrack) {
  const projectButtons = Array.from(document.querySelectorAll("[data-project-direction]"));
  const projectCards = Array.from(projectTrack.querySelectorAll(".project-card"));
  let dragStart = null;

  const currentProjectIndex = () => {
    const trackBounds = projectTrack.getBoundingClientRect();
    const paddingLeft = parseFloat(window.getComputedStyle(projectTrack).paddingLeft) || 0;
    const snapPosition = trackBounds.left + paddingLeft;

    return projectCards.reduce((closestIndex, card, index) => {
      const closestDistance = Math.abs(projectCards[closestIndex].getBoundingClientRect().left - snapPosition);
      const distance = Math.abs(card.getBoundingClientRect().left - snapPosition);
      return distance < closestDistance ? index : closestIndex;
    }, 0);
  };

  const updateProjectButtons = () => {
    const activeIndex = currentProjectIndex();
    projectButtons.forEach((button) => {
      const direction = Number(button.dataset.projectDirection);
      button.disabled = direction < 0 ? activeIndex === 0 : activeIndex === projectCards.length - 1;
    });
  };

  projectButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (projectCards.length === 0) return;
      const direction = Number(button.dataset.projectDirection);
      const activeIndex = currentProjectIndex();
      const targetIndex = Math.max(0, Math.min(projectCards.length - 1, activeIndex + direction));
      const trackBounds = projectTrack.getBoundingClientRect();
      const paddingLeft = parseFloat(window.getComputedStyle(projectTrack).paddingLeft) || 0;
      const targetLeft = projectTrack.scrollLeft
        + projectCards[targetIndex].getBoundingClientRect().left
        - trackBounds.left
        - paddingLeft;
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      projectTrack.scrollTo({ left: targetLeft, behavior });
    });
  });

  projectTrack.addEventListener("scroll", updateProjectButtons, { passive: true });
  window.addEventListener("resize", updateProjectButtons);
  projectTrack.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    dragStart = { x: event.clientX, scrollLeft: projectTrack.scrollLeft };
    projectTrack.setPointerCapture(event.pointerId);
  });
  projectTrack.addEventListener("pointermove", (event) => {
    if (!dragStart) return;
    if (Math.abs(event.clientX - dragStart.x) > 4) projectTrack.classList.add("is-dragging");
    if (projectTrack.classList.contains("is-dragging")) {
      projectTrack.scrollLeft = dragStart.scrollLeft - (event.clientX - dragStart.x);
    }
  });
  const endProjectDrag = () => {
    dragStart = null;
    projectTrack.classList.remove("is-dragging");
  };
  projectTrack.addEventListener("pointerup", endProjectDrag);
  projectTrack.addEventListener("pointercancel", endProjectDrag);
  updateProjectButtons();
}

const contactForm = document.querySelector("#contact-form");
const feedback = document.querySelector("#form-feedback");

if (contactForm && feedback) {
  const fields = {
    name: contactForm.elements.namedItem("name"),
    email: contactForm.elements.namedItem("email"),
    message: contactForm.elements.namedItem("message"),
  };

  Object.values(fields).forEach((field) => {
    field.addEventListener("input", () => {
      field.removeAttribute("aria-invalid");
      feedback.textContent = "";
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const message = fields.message.value.trim();
    const invalidFields = [];

    if (!name) invalidFields.push(fields.name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) invalidFields.push(fields.email);
    if (!message) invalidFields.push(fields.message);

    Object.values(fields).forEach((field) => field.removeAttribute("aria-invalid"));

    if (invalidFields.length > 0) {
      invalidFields.forEach((field) => field.setAttribute("aria-invalid", "true"));
      feedback.textContent = invalidFields.includes(fields.email)
        ? "Enter your name, a valid email address, and a message."
        : "Please complete your name, email address, and message.";
      invalidFields[0].focus();
      return;
    }

    window.alert("Message submitted successfully!");
    contactForm.reset();
  });
}

const revealItems = document.querySelectorAll(
  ".about-layout, .about-facts, .project-card, .experience .section-heading-row, " +
  ".timeline-item, .certificate-card, .skills-layout, .build-notes .section-heading-row, " +
  ".note-card, .contact-copy, .contact-form"
);
const sectionLinks = Array.from(document.querySelectorAll(".dock-dot"));
const currentSection = document.querySelector(".dock-current");
const currentLabel = document.querySelector(".dock-current-label");
const dockIndex = document.querySelector("#dock-index");

if ("IntersectionObserver" in window) {
  revealItems.forEach((item) => item.setAttribute("data-reveal", ""));
  document.documentElement.classList.add("js-ready");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => revealObserver.observe(item));

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const activeLink = sectionLinks.find((link) => link.getAttribute("href") === `#${entry.target.id}`);
      if (!activeLink) return;

      sectionLinks.forEach((link) => {
        link.classList.toggle("is-active", link === activeLink);
        if (link === activeLink) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });

      const sectionName = activeLink.getAttribute("aria-label");
      if (currentLabel) currentLabel.textContent = sectionName.toUpperCase();
      if (currentSection) {
        currentSection.href = activeLink.href;
        currentSection.setAttribute("aria-label", `Current section: ${sectionName}`);
      }
      if (dockIndex) dockIndex.textContent = String(sectionLinks.indexOf(activeLink) + 1).padStart(2, "0");
    });
  }, { rootMargin: "-38% 0px -52% 0px", threshold: 0 });

  document.querySelectorAll("main > section[id]").forEach((section) => sectionObserver.observe(section));
}
