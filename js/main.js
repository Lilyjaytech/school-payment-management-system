// ===============================
// IPMC MAIN.JS
// Handles Splash, Login, and Routing
// ===============================

// === SPLASH ANIMATION ===
window.addEventListener("load", () => {
  const splash = document.getElementById("splash-screen");
  const logo = document.querySelector(".splash-logo");
  const year = document.getElementById("year");

  if (year) year.textContent = new Date().getFullYear();

  // Animate logo with bounce and glow
  if (logo) {
    logo.style.transition = "transform 0.6s ease-in-out, filter 0.6s";
    setInterval(() => {
      logo.style.transform = "scale(1.1)";
      logo.style.filter = "drop-shadow(0 0 15px rgba(255, 255, 255, 0.6))";
      setTimeout(() => {
        logo.style.transform = "scale(1)";
        logo.style.filter = "drop-shadow(0 0 0 rgba(0, 0, 0, 0))";
      }, 400);
    }, 1200);
  }

  // Hide splash after 2.5 seconds
  if (splash) {
    setTimeout(() => {
      splash.style.transition = "opacity 0.6s ease, visibility 0.6s";
      splash.style.opacity = "0";
      splash.style.visibility = "hidden";
    }, 2500);
  }
});

// === LOGIN FUNCTIONALITY ===
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");

  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const role = document.getElementById("role").value.trim();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!role || !username || !password) {
      alert("Please fill in all fields.");
      return;
    }

    // Simulate login
    if (role === "admin" && username === "admin" && password === "1234") {
      alert("Welcome, Admin!");
      window.location.href = "admin.html";
    } else if (role === "student" && username === "student" && password === "1234") {
      localStorage.setItem("spmsActiveUser", username);
      alert("Welcome, Student!");
      window.location.href = "student.html";
    } else {
      alert("Invalid credentials. Try:\nAdmin → admin / 1234\nStudent → student / 1234");
    }
  });
});