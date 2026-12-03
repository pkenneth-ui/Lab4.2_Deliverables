// ==========================================================================
// Theme Management with Safe Persistence
// ==========================================================================
const themeToggle = document.getElementById("theme-toggle");
const THEME_STORAGE_KEY = "portfolio-theme";

function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage may be unavailable in restricted/private contexts
  }
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  if (themeToggle) {
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  }
}

const savedTheme = getSavedTheme();
const prefersDark =
  window.matchMedia &&
  window.matchMedia("(prefers-color-scheme: dark)").matches;

if (savedTheme === "dark" || savedTheme === "light") {
  applyTheme(savedTheme);
} else if (prefersDark) {
  applyTheme("dark");
} else {
  applyTheme("light");
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark");
    const newTheme = isDark ? "dark" : "light";
    applyTheme(newTheme);
    saveTheme(newTheme);
  });
}

// ==========================================================================
// Avatar Fallback (CSP-Safe)
// ==========================================================================
const heroAvatar = document.getElementById("hero-avatar");
if (heroAvatar) {
  heroAvatar.addEventListener("error", () => {
    const fallbackSvg =
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">' +
          '<rect width="160" height="160" fill="#2563eb"/>' +
          '<text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" ' +
          'font-family="Inter, sans-serif" font-size="52" font-weight="700" fill="#ffffff">KP</text>' +
        "</svg>"
      );
    if (heroAvatar.src !== fallbackSvg) {
      heroAvatar.src = fallbackSvg;
    }
  });
}

// ==========================================================================
// Active Navigation Highlight on Scroll
// ==========================================================================
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-link");

if (sections.length && navLinks.length && "IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const activeId = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${activeId}`
            );
          });
        }
      });
    },
    {
      root: null,
      rootMargin: "-20% 0px -60% 0px",
      threshold: 0
    }
  );

  sections.forEach((section) => navObserver.observe(section));
}

// ==========================================================================
// Contact Email Copy (Bot-Resistant Assembly)
// ==========================================================================
const CONTACT_USER = "p.kennethnicolaipepino";
const CONTACT_DOMAIN = "gmail.com";

function getContactEmail() {
  return `${CONTACT_USER}@${CONTACT_DOMAIN}`;
}

const copyEmailBtn = document.getElementById("copy-email-btn");
const emailDisplay = document.getElementById("email-display");

if (copyEmailBtn && emailDisplay) {
  const fullEmail = getContactEmail();
  emailDisplay.textContent = fullEmail;

  copyEmailBtn.addEventListener("click", async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullEmail);
        emailDisplay.textContent = "Email copied to clipboard!";
        setTimeout(() => {
          emailDisplay.textContent = fullEmail;
        }, 2500);
      } else {
        window.location.href = `mailto:${fullEmail}`;
      }
    } catch {
      window.location.href = `mailto:${fullEmail}`;
    }
  });
}

// ==========================================================================
// Hardened Contact Form Validation, Web3Forms / Mailto & Copy Fallback
// ==========================================================================
// Optional: Paste your free Web3Forms public access key to send directly via API
const WEB3FORMS_ACCESS_KEY = "";

const form = document.querySelector(".contact-form");
const statusEl = document.getElementById("form-status");
const copyMessageBtn = document.getElementById("copy-message-btn");
let lastSubmitTime = 0;
let statusTimeoutId = null;

function createStatusIcon(type) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "icon link-icon");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  if (type === "success") {
    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "10");
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", "m9 12 2 2 4-4");
    svg.appendChild(circle);
    svg.appendChild(path);
  } else {
    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "10");
    const line1 = document.createElementNS(svgNS, "line");
    line1.setAttribute("x1", "12");
    line1.setAttribute("x2", "12");
    line1.setAttribute("y1", "8");
    line1.setAttribute("y2", "12");
    const line2 = document.createElementNS(svgNS, "line");
    line2.setAttribute("x1", "12");
    line2.setAttribute("x2", "12.01");
    line2.setAttribute("y1", "16");
    line2.setAttribute("y2", "16");
    svg.appendChild(circle);
    svg.appendChild(line1);
    svg.appendChild(line2);
  }

  return svg;
}

function setFormStatus(type, message) {
  if (!statusEl) return;
  if (statusTimeoutId) {
    clearTimeout(statusTimeoutId);
  }
  statusEl.textContent = "";
  statusEl.className = `form-status ${type}`;
  statusEl.appendChild(createStatusIcon(type));
  statusEl.appendChild(document.createTextNode(message));

  statusTimeoutId = setTimeout(() => {
    statusEl.textContent = "";
    statusEl.className = "form-status";
  }, 5000);
}

function validateFormInputs() {
  const honeypot = document.getElementById("website");
  if (honeypot && honeypot.value.trim() !== "") {
    return { bot: true };
  }

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  if (!name || !email || !message) {
    setFormStatus("error", "Please fill in all fields before submitting.");
    return null;
  }

  if (name.length > 100 || email.length > 150 || message.length > 1000) {
    setFormStatus("error", "Input exceeds allowed character length.");
    return null;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(email)) {
    setFormStatus("error", "Please enter a valid email address.");
    return null;
  }

  return { bot: false, name, email, message };
}

if (copyMessageBtn && form) {
  copyMessageBtn.addEventListener("click", async () => {
    const data = validateFormInputs();
    if (!data || data.bot) return;

    const formatted = `To: ${getContactEmail()}\nFrom: ${data.name} (${data.email})\n\n${data.message}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(formatted);
        setFormStatus("success", "Formatted message copied! Paste it into your email app.");
      } else {
        setFormStatus("error", "Clipboard is unavailable in this browser.");
      }
    } catch {
      setFormStatus("error", "Could not copy message to clipboard.");
    }
  });
}

if (form && statusEl) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = validateFormInputs();
    if (!data) return;
    if (data.bot) {
      form.reset();
      return;
    }

    // Simple client-side rate limit (5s cooldown)
    const now = Date.now();
    if (now - lastSubmitTime < 5000) {
      setFormStatus("error", "Please wait a few seconds before sending again.");
      return;
    }
    lastSubmitTime = now;

    if (WEB3FORMS_ACCESS_KEY) {
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            name: data.name,
            email: data.email,
            message: data.message
          })
        });
        const json = await res.json();
        if (res.ok && json.success) {
          setFormStatus("success", `Thank you, ${data.name}! Your message has been sent.`);
          form.reset();
          return;
        }
      } catch {
        // Fall through to mailto fallback if network request fails
      }
    }

    // Safe mailto fallback
    const subject = encodeURIComponent(`Portfolio Inquiry from ${data.name}`);
    const body = encodeURIComponent(
      `Name: ${data.name}\nReply-To: ${data.email}\n\n${data.message}`
    );
    window.location.href = `mailto:${getContactEmail()}?subject=${subject}&body=${body}`;

    setFormStatus(
      "success",
      `Thank you, ${data.name}! Opening your email client (or use Copy Message).`
    );
    form.reset();
  });
}
