if (localStorage.getItem("currentUser")) {
  window.location.href = "../fooldal/fooldal.html";
}

function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");

function switchTab(mode) {
  const isLogin = mode === "login";
  loginForm.classList.toggle("hidden", !isLogin);
  registerForm.classList.toggle("hidden", isLogin);
  tabLogin.classList.toggle("active", isLogin);
  tabRegister.classList.toggle("active", !isLogin);
}

tabLogin.onclick = () => switchTab("login");
tabRegister.onclick = () => switchTab("register");

function enterAsGuest() {
  localStorage.setItem("currentUser", "Vendég");
  window.location.href = "../fooldal/fooldal.html";
}

document.getElementById("guestButton").onclick = enterAsGuest;
document.getElementById("guestButtonReg").onclick = enterAsGuest;

loginForm.onsubmit = (e) => {
  e.preventDefault();
  const name = document.getElementById("loginUser").value.trim();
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
  const name = document.getElementById("regUser").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const pass = document.getElementById("regPass").value;
  const users = getUsers();

  if (name.toLowerCase() === "vendég" || users.some((u) => u.name === name)) {
    document.getElementById("registerError").textContent = "Ez a felhasználónév már foglalt.";
    return;
  }

  users.push({ name, email, pass });
  saveUsers(users);

  registerForm.reset();
  document.getElementById("registerError").textContent = "";
  document.getElementById("loginError").textContent = "";
  document.getElementById("loginSuccess").textContent = "Sikeres regisztráció! Most már beléphetsz.";
  switchTab("login");
};