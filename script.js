// ==========================================================================
// Theme Management with Persistence
// ==========================================================================
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = themeToggle.querySelector(".theme-icon");

function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark");
    themeIcon.textContent = "☀️";
    themeToggle.setAttribute("aria-label", "Switch to light mode");
  } else {
    document.body.classList.remove("dark");
    themeIcon.textContent = "🌙";
    themeToggle.setAttribute("aria-label", "Switch to dark mode");
  }
}

// 1. Check saved user preference, or fallback to system preference
const savedTheme = localStorage.getItem("portfolio-theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

if (savedTheme) {
  applyTheme(savedTheme);
} else if (prefersDark) {
  applyTheme("dark");
}

// 2. Toggle button listener
themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  const newTheme = isDark ? "dark" : "light";
  applyTheme(newTheme);
  localStorage.setItem("portfolio-theme", newTheme);
});

// ==========================================================================
// Active Navigation Highlight on Scroll
// ==========================================================================
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-link");

const navObserverOptions = {
  root: null,
  rootMargin: "-20% 0px -60% 0px",
  threshold: 0
};

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const activeId = entry.target.getAttribute("id");
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${activeId}`) {
          link.classList.add("active");
        } else {
          link.classList.remove("active");
        }
      });
    }
  });
}, navObserverOptions);

sections.forEach((section) => navObserver.observe(section));

// ==========================================================================
// Contact Form Validation & Feedback
// ==========================================================================
const form = document.querySelector(".contact-form");
const status = document.getElementById("form-status");

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    // Reset status classes
    status.className = "form-status";

    if (!name || !email || !message) {
      status.textContent = "⚠️ Please fill in all fields before submitting.";
      status.classList.add("error");
      return;
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      status.textContent = "⚠️ Please enter a valid email address.";
      status.classList.add("error");
      return;
    }

    // Success response
    status.textContent = `✅ Thank you, ${name}! Your message has been sent.`;
    status.classList.add("success");
    form.reset();

    // Clear feedback after 5 seconds
    setTimeout(() => {
      status.textContent = "";
      status.className = "form-status";
    }, 5000);
  });
}
