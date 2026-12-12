function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

document.getElementById("showRegister").onclick = () => {
  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");
};

document.getElementById("showLogin").onclick = () => {
  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
};

loginForm.onsubmit = (e) => {
  e.preventDefault();
  const name = document.getElementById("loginUser").value;
  const pass = document.getElementById("loginPass").value;
  const found = getUsers().find((u) => u.name === name && u.pass === pass);

  if (!found) {
    document.getElementById("loginSuccess").textContent = "";
    document.getElementById("loginError").textContent = "Hibás felhasználónév vagy jelszó.";
    return;
  }

  localStorage.setItem("currentUser", name);
  window.location.href = "../fooldal/fooldal.html";
};

registerForm.onsubmit = (e) => {
  e.preventDefault();
  const name = document.getElementById("regUser").value;
  const email = document.getElementById("regEmail").value;
  const pass = document.getElementById("regPass").value;
  const users = getUsers();

  if (users.some((u) => u.name === name)) {
    document.getElementById("registerError").textContent = "Ez a felhasználónév már foglalt.";
    return;
  }

  users.push({ name, email, pass });
  saveUsers(users);

  registerForm.reset();
  document.getElementById("registerError").textContent = "";
  document.getElementById("loginError").textContent = "";
  document.getElementById("loginSuccess").textContent = "Sikeres regisztráció! Jelentkezz be.";
  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
};

const slides = document.querySelectorAll(".slide");
let current = 0;

setInterval(() => {
  slides[current].classList.remove("active");
  current = (current + 1) % slides.length;
  slides[current].classList.add("active");
}, 3500);