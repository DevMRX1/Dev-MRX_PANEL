// frontend/auth.js

// Cambia la base si tu backend usa otro host/puerto en Koder
const API_BASE = (location.hostname === "localhost") ? "http://localhost:4000/api" : "/api";
const TOKEN_KEY = "MRX_TOKEN";

async function registerUser() {
  const user = document.getElementById("user").value.trim();
  const pass = document.getElementById("pass").value;
  if (!user || !pass) { alert("Completa usuario y contraseña"); return; }

  try {
    const res = await fetch(API_BASE + "/auth/register", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ user, pass })
    });
    const j = await res.json();
    if (res.ok && j.status === "ok") {
      alert("Registro exitoso. Inicia sesión.");
    } else {
      alert("Error registro: " + (j.error || JSON.stringify(j)));
    }
  } catch (err) {
    console.error(err);
    alert("Error de red en registro");
  }
}

async function login() {
  const user = document.getElementById("user").value.trim();
  const pass = document.getElementById("pass").value;
  const captchaInput = document.getElementById("captcha-input") ? document.getElementById("captcha-input").value.trim() : null;
  const captchaBox = document.getElementById("captcha-box") ? document.getElementById("captcha-box").innerText.trim() : null;
  if(!user || !pass){ alert("Completa usuario y contraseña"); return; }
  if(captchaBox && captchaInput !== captchaBox){ alert("Captcha incorrecto"); return; }
  try {
    const res = await fetch(API_BASE + "/auth/login", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ user, pass })
    });
    const j = await res.json();
    if (res.ok && j.token) {
      localStorage.setItem(TOKEN_KEY, j.token);
      // opcional: guarda user
      localStorage.setItem("MRX_USER", j.user || user);
      // redirige al panel
      window.location = "panel.html";
    } else {
      alert("Login falló: " + (j.error || "credenciales inválidas"));
    }
  } catch (err) {
    console.error(err);
    alert("Error de red en login");
  }
}

// pequeña utilidad para mostrar captcha si existe
if (document.getElementById("captcha-box")) {
  function generateCaptcha() {
    const v = Math.floor(1000 + Math.random()*8999);
    document.getElementById("captcha-box").innerText = v;
  }
  generateCaptcha();
  // recargar captcha al hacer click
  document.getElementById("captcha-box").addEventListener("click", generateCaptcha);
}

// Atacha botones si usas botones por id
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault(); // Evita que el formulario se envíe de la forma tradicional
      login();
    });
  }
});