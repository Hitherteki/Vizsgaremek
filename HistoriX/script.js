function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function setupLogin() {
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

  loginForm.onsubmit = (event) => {
    event.preventDefault();
    const name = document.getElementById("loginUser").value;
    const pass = document.getElementById("loginPass").value;
    const found = getUsers().find((u) => u.name === name && u.pass === pass);
    if (!found) {
      document.getElementById("loginError").textContent = "Hibás adatok.";
      return;
    }
    localStorage.setItem("currentUser", name);
    window.location.href = "fooldal.html";
  };

  registerForm.onsubmit = (event) => {
    event.preventDefault();
    const name = document.getElementById("regUser").value;
    const email = document.getElementById("regEmail").value;
    const pass = document.getElementById("regPass").value;
    const users = getUsers();
    if (users.some((u) => u.name === name)) {
      document.getElementById("registerError").textContent = "Foglalt név.";
      return;
    }
    users.push({ name, email, pass });
    saveUsers(users);
    localStorage.setItem("currentUser", name);
    window.location.href = "fooldal.html";
  };

  const slides = document.querySelectorAll(".slide");
  let current = 0;
  setInterval(() => {
    slides[current].classList.remove("active");
    current = (current + 1) % slides.length;
    slides[current].classList.add("active");
  }, 3500);
}

function setupSearch() {
  const input = document.getElementById("searchInput");

  input.oninput = () => {
    const text = input.value.toLowerCase();
    let hits = 0;

    document.querySelectorAll(".category li").forEach((item) => {
      const title = item.querySelector("span").textContent.toLowerCase();
      const match = title.includes(text);
      item.classList.toggle("hidden", !match);
      if (match) hits++;
    });

    document.querySelectorAll(".category").forEach((section) => {
      const visible = section.querySelectorAll("li:not(.hidden)").length;
      section.classList.toggle("hidden", visible === 0);
    });
    document.getElementById("noResult").classList.toggle("hidden", hits > 0);
  };

  document.getElementById("searchForm").onsubmit = (event) => event.preventDefault();
}
function setupProfile(currentName) {
  const dialog = document.getElementById("profileDialog");
  const nameInput = document.getElementById("profileName");
  const emailInput = document.getElementById("profileEmail");
  const passInput = document.getElementById("profilePass");
  const message = document.getElementById("profileMessage");

  document.getElementById("profileButton").onclick = () => {
    const user = getUsers().find((u) => u.name === currentName);
    nameInput.value = user.name;
    emailInput.value = user.email || "";
    passInput.value = "";
    message.textContent = "";
    dialog.showModal();
  };

  document.getElementById("closeProfile").onclick = () => dialog.close();

  document.getElementById("profileForm").onsubmit = (event) => {
    event.preventDefault();
    const users = getUsers();
    const user = users.find((u) => u.name === currentName);
    user.email = emailInput.value;
    if (passInput.value) {
      user.pass = passInput.value;
    }
    saveUsers(users);
    message.textContent = "Az adataid mentve.";
  };
}

function setupMain() {
  const currentName = localStorage.getItem("currentUser");
  if (!currentName) {
    window.location.href = "index.html";
    return;
  }

  document.getElementById("logoutButton").onclick = () => {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
  };

  setupSearch();
  setupProfile(currentName);
}

if (document.body.dataset.page === "login") {
  setupLogin();
} else {
  setupMain();
}