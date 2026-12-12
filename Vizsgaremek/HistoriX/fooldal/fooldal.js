function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

const currentName = localStorage.getItem("currentUser");
if (!currentName) {
  window.location.href = "../index/index.html";
}

document.getElementById("logoutButton").onclick = () => {
  localStorage.removeItem("currentUser");
  window.location.href = "../index/index.html";
};

const searchInput = document.getElementById("searchInput");

searchInput.oninput = () => {
  const text = searchInput.value.toLowerCase();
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

document.getElementById("searchForm").onsubmit = (e) => e.preventDefault();

const dialog = document.getElementById("profileDialog");
const nameInput = document.getElementById("profileName");
const emailInput = document.getElementById("profileEmail");
const passInput = document.getElementById("profilePass");
const message = document.getElementById("profileMessage");

document.getElementById("profileButton").onclick = () => {
  const user = getUsers().find((u) => u.name === currentName);
  if (user) {
    nameInput.value = user.name;
    emailInput.value = user.email || "";
  }
  passInput.value = "";
  message.textContent = "";
  dialog.showModal();
};

document.getElementById("closeProfile").onclick = () => dialog.close();

document.getElementById("profileForm").onsubmit = (e) => {
  e.preventDefault();
  const users = getUsers();
  const user = users.find((u) => u.name === currentName);

  if (user) {
    user.email = emailInput.value;
    if (passInput.value) {
      user.pass = passInput.value;
    }
    saveUsers(users);
    message.textContent = "Az adataid mentve.";
  }
};