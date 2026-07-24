/* ============================================================
   ADITHI VENKATAKRISHNAN — PERSONAL PORTFOLIO
   File 3 of 3: script.js
   Modules (each an IIFE so nothing leaks globally):
     1. Helpers            7. Project carousel
     2. Loader             8. Project modal
     3. Typing roles       9. Theme toggle (light default)
     4. Navigation        10. Back to top
     5. Scroll reveal     11. Contact form (Formspree)
     6. Counters          12. Footer year
   ============================================================ */

"use strict";

/* ------------------------------------------------------------
   1. HELPERS
   ------------------------------------------------------------ */
const $  = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const prefersReducedMotion =
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ------------------------------------------------------------
   2. PAGE LOADER — hide once everything is ready
   ------------------------------------------------------------ */
(function initLoader() {
  const loader = $("#loader");
  if (!loader) return;

  const hideLoader = () => loader.classList.add("is-hidden");

  if (document.readyState === "complete") {
    hideLoader();
  } else {
    window.addEventListener("load", hideLoader);
    // Safety net: never trap the visitor behind the loader
    setTimeout(hideLoader, 2500);
  }
})();


/* ------------------------------------------------------------
   3. ROLE MORPH — original fade/flip treatment (not type-and-delete)
   ------------------------------------------------------------ */
(function initRoleMorph() {
  const target = $("#rotating-role");
  if (!target) return;
  const roles = ["AI Engineering", "Business Intelligence", "Data Analytics", "AI/ML Internships", "Backend Development", "Frontend Development"];
  let index = 0;
  if (prefersReducedMotion) { setInterval(() => { index=(index+1)%roles.length; target.textContent=roles[index]; }, 2800); return; }
  setInterval(() => {
    target.classList.remove("role-in"); target.classList.add("role-out");
    setTimeout(() => { index=(index+1)%roles.length; target.textContent=roles[index]; target.classList.remove("role-out"); void target.offsetWidth; target.classList.add("role-in"); }, 330);
  }, 2600);
})();


/* ------------------------------------------------------------
   4. NAVIGATION — scrolled style, mobile menu, active link
   ------------------------------------------------------------ */
(function initNavigation() {
  const nav       = $("#nav");
  const navLinks  = $("#nav-links");
  const hamburger = $("#hamburger");
  const links     = $$(".nav-link");

  if (!nav) return;

  // Solid nav background after scrolling a little
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu open / close
  if (hamburger && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove("is-open");
      hamburger.classList.remove("is-open");
      hamburger.setAttribute("aria-expanded", "false");
      hamburger.setAttribute("aria-label", "Open menu");
    };

    hamburger.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      hamburger.classList.toggle("is-open", open);
      hamburger.setAttribute("aria-expanded", String(open));
      hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    // Close after choosing a link or pressing Escape
    links.forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  // Highlight the link of the section currently in view
  const sections = links
    .map((link) => $(link.getAttribute("href")))
    .filter(Boolean);

  const setActive = (id) => {
    links.forEach((link) =>
      link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`)
    );
  };

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((section) => sectionObserver.observe(section));
})();


/* ------------------------------------------------------------
   5. SCROLL REVEAL — .reveal elements fade in once
   ------------------------------------------------------------ */
(function initScrollReveal() {
  const revealEls = $$(".reveal");
  if (!revealEls.length) return;

  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => observer.observe(el));
})();


/* ------------------------------------------------------------
   6. ANIMATED COUNTERS in the About section
   ------------------------------------------------------------ */
(function initCounters() {
  const counters = $$(".stat-number");
  if (!counters.length) return;

  const animate = (el) => {
    const targetValue = parseInt(el.dataset.target, 10) || 0;

    if (prefersReducedMotion) {
      el.textContent = targetValue;
      return;
    }

    const duration = 1200;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.round(eased * targetValue);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((el) => observer.observe(el));
})();


/* ------------------------------------------------------------
   7. PROJECT CAROUSEL — arrows, swipe, drag, dots, keyboard
   ------------------------------------------------------------ */
(function initProjectCarousel() {
  const track   = $("#carousel-track");
  const prevBtn = $("#carousel-prev");
  const nextBtn = $("#carousel-next");
  const dotsBox = $("#carousel-dots");
  if (!track) return;

  const cards = $$(".project-card", track);

  // How far one arrow press moves: one card width + gap
  const stepSize = () => {
    const card = cards[0];
    if (!card) return track.clientWidth;
    const gap = parseFloat(getComputedStyle(track).columnGap || "22") || 22;
    return card.getBoundingClientRect().width + gap;
  };

  const maxScroll = () => track.scrollWidth - track.clientWidth;

  // --- Arrows -------------------------------------------------
  const updateArrows = () => {
    if (!prevBtn || !nextBtn) return;
    prevBtn.disabled = track.scrollLeft <= 4;
    nextBtn.disabled = track.scrollLeft >= maxScroll() - 4;
  };

  if (prevBtn) prevBtn.addEventListener("click", () => track.scrollBy({ left: -stepSize(), behavior: "smooth" }));
  if (nextBtn) nextBtn.addEventListener("click", () => track.scrollBy({ left:  stepSize(), behavior: "smooth" }));

  // --- Dots (one per card) -----------------------------------
  let dots = [];
  if (dotsBox) {
    cards.forEach((card, i) => {
      const dot = document.createElement("button");
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", `Go to project ${i + 1}: ${card.dataset.title || ""}`);
      dot.addEventListener("click", () => {
        track.scrollTo({ left: i * stepSize(), behavior: "smooth" });
      });
      dotsBox.appendChild(dot);
      dots.push(dot);
    });
  }

  const updateDots = () => {
    if (!dots.length) return;
    const index = Math.min(
      cards.length - 1,
      Math.round(track.scrollLeft / stepSize())
    );
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
  };

  const onTrackScroll = () => {
    updateArrows();
    updateDots();
  };
  track.addEventListener("scroll", onTrackScroll, { passive: true });
  window.addEventListener("resize", onTrackScroll);
  onTrackScroll();

  // --- Keyboard support on the focused track ------------------
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); track.scrollBy({ left:  stepSize(), behavior: "smooth" }); }
    if (e.key === "ArrowLeft")  { e.preventDefault(); track.scrollBy({ left: -stepSize(), behavior: "smooth" }); }
  });

  // --- Mouse drag (touch swipe works natively via overflow) ---
  let isDown = false;
  let startX = 0;
  let startScroll = 0;
  let dragged = false;

  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;       // touch scrolls natively
    isDown = true;
    dragged = false;
    startX = e.clientX;
    startScroll = track.scrollLeft;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDown) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) {
      dragged = true;
      track.classList.add("is-dragging");
      track.scrollLeft = startScroll - dx;
    }
  });

  window.addEventListener("pointerup", () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove("is-dragging");
    // Snap to the nearest card after a drag
    if (dragged) {
      const index = Math.round(track.scrollLeft / stepSize());
      track.scrollTo({ left: index * stepSize(), behavior: "smooth" });
    }
  });

  // Don't fire card links/buttons at the end of a drag
  track.addEventListener("click", (e) => {
    if (dragged) {
      e.preventDefault();
      e.stopPropagation();
      dragged = false;
    }
  }, true);
})();


/* ------------------------------------------------------------
   8. PROJECT MODAL — filled from each card's data-* attributes
   ------------------------------------------------------------ */
(function initProjectModal() {
  const modal        = $("#project-modal");
  const modalTitle   = $("#modal-title");
  const modalDetails = $("#modal-details");
  const modalTech    = $("#modal-tech");
  if (!modal) return;

  let lastFocused = null;

  const openModal = (card) => {
    lastFocused = document.activeElement;

    modalTitle.textContent   = card.dataset.title || "";
    modalDetails.textContent = card.dataset.details || "";

    modalTech.innerHTML = "";
    (card.dataset.tech || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .forEach((tech) => {
        const li = document.createElement("li");
        li.className = "tech-badge";
        li.textContent = tech;
        modalTech.appendChild(li);
      });

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $(".modal-close", modal).focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  };

  $$(".view-details").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".project-card");
      if (card) openModal(card);
    });
  });

  $$("[data-close-modal]", modal).forEach((el) =>
    el.addEventListener("click", closeModal)
  );

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
})();


/* ------------------------------------------------------------
   9. THEME TOGGLE — light is the default; dark is remembered
   ------------------------------------------------------------ */
(function initThemeToggle() {
  const toggle = $("#theme-toggle");
  if (!toggle) return;

  const STORAGE_KEY = "adithi-portfolio-theme";

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark-theme", isDark);
    toggle.setAttribute("aria-pressed", String(isDark));
  }

  // Restore the saved theme (try/catch: localStorage can be blocked)
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") applyTheme(saved);
  } catch (err) {
    /* localStorage unavailable — stay on the light theme */
  }

  toggle.addEventListener("click", () => {
    const newTheme = document.body.classList.contains("dark-theme")
      ? "light"
      : "dark";
    applyTheme(newTheme);
    try {
      localStorage.setItem(STORAGE_KEY, newTheme);
    } catch (err) {
      /* saving failed — theme still works for this visit */
    }
  });
})();


/* ------------------------------------------------------------
   10. BACK-TO-TOP BUTTON
   ------------------------------------------------------------ */
(function initBackToTop() {
  const button = $("#back-to-top");
  if (!button) return;

  const onScroll = () =>
    button.classList.toggle("is-visible", window.scrollY > 500);

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  button.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" })
  );
})();


/* ------------------------------------------------------------
   11. CONTACT FORM — validation + real sending
   ┌─────────────────────────────────────────────────────────┐
   │ HOW TO RECEIVE MESSAGES IN YOUR INBOX (2 minutes):      │
   │   1. Go to https://formspree.io and sign up with        │
   │      adithiv1411@gmail.com (free plan is fine).         │
   │   2. Create a new form — Formspree gives you a URL      │
   │      like https://formspree.io/f/abcd1234               │
   │   3. Paste that URL into FORMSPREE_ENDPOINT below.      │
   │                                                         │
   │ Until then, submitting the form opens a pre-filled      │
   │ email to adithiv1411@gmail.com, so it always works.     │
   └─────────────────────────────────────────────────────────┘
   ------------------------------------------------------------ */
(function initContactForm() {
  const form = $("#contact-form");
  if (!form) return;

  // ▼▼▼ Replace with your Formspree form URL ▼▼▼
  const FORMSPREE_ENDPOINT = "https://formspree.io/f/YOUR_FORM_ID";
  const CONTACT_EMAIL = "adithiv1411@gmail.com";

  const successMessage = $(".form-success", form);
  const failMessage    = $(".form-fail", form);
  const submitButton   = $(".form-submit", form);

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldError(input, message) {
    const errorEl = input.parentElement.querySelector(".form-error");
    input.classList.toggle("is-invalid", Boolean(message));
    if (errorEl) errorEl.textContent = message || "";
  }

  function validateField(input) {
    const value = input.value.trim();

    if (!value) {
      setFieldError(input, "This field is required.");
      return false;
    }
    if (input.type === "email" && !EMAIL_PATTERN.test(value)) {
      setFieldError(input, "Please enter a valid email address.");
      return false;
    }
    if (input.id === "message" && value.length < 10) {
      setFieldError(input, "Please write at least 10 characters.");
      return false;
    }

    setFieldError(input, "");
    return true;
  }

  const fields = $$("input, textarea", form);

  fields.forEach((input) => {
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
      if (input.classList.contains("is-invalid")) validateField(input);
    });
  });

  const showStatus = (el) => {
    if (!el) return;
    el.hidden = false;
    setTimeout(() => (el.hidden = true), 7000);
  };

  async function handleSubmit(e) {
    e.preventDefault();

    if (successMessage) successMessage.hidden = true;
    if (failMessage) failMessage.hidden = true;

    // Validate every field; focus the first invalid one
    let firstInvalid = null;
    fields.forEach((input) => {
      const ok = validateField(input);
      if (!ok && !firstInvalid) firstInvalid = input;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    // Fallback while no Formspree endpoint is configured:
    // open the visitor's email app pre-filled with their message.
    if (FORMSPREE_ENDPOINT.includes("YOUR_FORM_ID")) {
      const subject = encodeURIComponent($("#subject", form).value.trim());
      const body = encodeURIComponent(
        `Name: ${$("#name", form).value.trim()}\n` +
        `Email: ${$("#email", form).value.trim()}\n\n` +
        `${$("#message", form).value.trim()}`
      );
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      form.reset();
      showStatus(successMessage);
      return;
    }

    // Real send through Formspree
    try {
      if (submitButton) submitButton.disabled = true;

      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });

      if (response.ok) {
        form.reset();
        showStatus(successMessage);
      } else {
        showStatus(failMessage);
      }
    } catch (err) {
      console.error("Contact form error:", err);
      showStatus(failMessage);
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  }

  form.addEventListener("submit", handleSubmit);
})();


/* ------------------------------------------------------------
   12. CURRENT YEAR IN THE FOOTER
   ------------------------------------------------------------ */
(function initFooterYear() {
  const copyEl = $(".footer-copy");
  if (!copyEl) return;

  const year = new Date().getFullYear();
  copyEl.textContent = `© ${year} Adithi Venkatakrishnan. All rights reserved.`;
})();


/* Original animated background: flowing light ribbons and free-moving sparks.
   This intentionally avoids connected dot-and-line networks. */
(function initFlowBackground(){
  const canvas=document.getElementById('flow-bg');
  if(!canvas||prefersReducedMotion) return;

  const ctx=canvas.getContext('2d');
  let w=0,h=0,dpr=1,time=0;
  let sparks=[];

  function resize(){
    dpr=Math.min(window.devicePixelRatio||1,2);
    w=window.innerWidth;
    h=window.innerHeight;
    canvas.width=Math.round(w*dpr);
    canvas.height=Math.round(h*dpr);
    canvas.style.width=w+'px';
    canvas.style.height=h+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);

    const count=Math.max(24,Math.min(58,Math.round(w*h/24000)));
    sparks=Array.from({length:count},()=>({
      x:Math.random()*w,
      y:Math.random()*h,
      vx:.28+Math.random()*.55,
      vy:(Math.random()-.5)*.16,
      r:.8+Math.random()*1.9,
      phase:Math.random()*Math.PI*2,
      alpha:.16+Math.random()*.28
    }));
  }

  function ribbon(yBase, amp, speed, phase, width, colorA, colorB){
    const gradient=ctx.createLinearGradient(0,0,w,0);
    gradient.addColorStop(0,colorA);
    gradient.addColorStop(.5,colorB);
    gradient.addColorStop(1,colorA);

    ctx.beginPath();
    for(let x=-40;x<=w+40;x+=18){
      const y=yBase
        +Math.sin(x*.006+time*speed+phase)*amp
        +Math.sin(x*.013-time*speed*.55+phase*.7)*amp*.32;
      if(x===-40) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.strokeStyle=gradient;
    ctx.lineWidth=width;
    ctx.lineCap='round';
    ctx.shadowBlur=22;
    ctx.shadowColor=colorB;
    ctx.stroke();
    ctx.shadowBlur=0;
  }

  function draw(){
    time+=.019;
    ctx.clearRect(0,0,w,h);

    const dark=document.body.classList.contains('dark-theme');

    if(dark){
      ribbon(h*.20,42,.85,.4,1.8,'rgba(52,109,255,0)','rgba(83,160,255,.52)');
      ribbon(h*.48,56,.70,2.0,1.5,'rgba(44,221,216,0)','rgba(71,220,255,.42)');
      ribbon(h*.76,46,.92,4.1,1.9,'rgba(129,77,255,0)','rgba(141,106,255,.48)');
    }else{
      ribbon(h*.20,40,.85,.4,1.4,'rgba(39,98,255,0)','rgba(54,120,255,.26)');
      ribbon(h*.48,54,.70,2.0,1.2,'rgba(0,176,188,0)','rgba(0,178,190,.20)');
      ribbon(h*.76,44,.92,4.1,1.4,'rgba(118,70,225,0)','rgba(118,70,225,.22)');
    }

    for(const s of sparks){
      s.x+=s.vx;
      s.y+=s.vy+Math.sin(time*1.6+s.phase)*.10;
      if(s.x>w+24){s.x=-24;s.y=Math.random()*h}
      if(s.y<-20)s.y=h+20;
      if(s.y>h+20)s.y=-20;

      const glow=dark ? `rgba(124,184,255,${s.alpha+.16})` : `rgba(37,101,220,${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
      ctx.fillStyle=glow;
      ctx.shadowBlur=dark?14:8;
      ctx.shadowColor=glow;
      ctx.fill();
    }
    ctx.shadowBlur=0;
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize',resize,{passive:true});
  resize();
  draw();
})();

/* Small robot cursor with no arrow silhouette. */
(function initRobotCursor(){
  if(!matchMedia('(pointer:fine)').matches) return;
  const el=document.getElementById('robot-cursor');
  if(!el) return;

  let x=-100,y=-100,tx=-100,ty=-100;
  window.addEventListener('pointermove',e=>{
    tx=e.clientX-17;
    ty=e.clientY-17;
    el.style.opacity='1';
  },{passive:true});

  window.addEventListener('pointerover',e=>{
    el.classList.toggle('is-hovering',!!e.target.closest('a,button,input,textarea,select,[tabindex]'));
  });

  window.addEventListener('pointerleave',()=>{el.style.opacity='0';});

  (function follow(){
    x+=(tx-x)*.42;
    y+=(ty-y)*.42;
    el.style.transform=`translate3d(${x}px,${y}px,0)`;
    requestAnimationFrame(follow);
  })();
})();
