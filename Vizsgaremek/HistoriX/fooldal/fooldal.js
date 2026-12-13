const currentName = localStorage.getItem("currentUser");
if (!currentName) {
  window.location.href = "../index/index.html";
}

const isGuest = currentName === "Vendég";
const favKey = `favorites_${currentName}`;
const dlKey = `downloads_${currentName}`;

function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function getList(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

function normalizeText(text) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

document.getElementById("userGreeting").textContent = currentName;

const profileButton = document.getElementById("profileButton");
if (isGuest) {
  profileButton.classList.add("hidden");
}

document.getElementById("logoutButton").onclick = () => {
  localStorage.removeItem("currentUser");
  window.location.href = "../index/index.html";
};

const cards = Array.from(document.querySelectorAll(".card"));
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("searchInput");
const activeHeading = document.getElementById("activeHeading");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");

let activeFilter = "all";
let favorites = getList(favKey);
let downloads = getList(dlKey);

function updateCounts() {
  document.querySelector('[data-count="all"]').textContent = cards.length;
  ["dolgozat", "erdekesseg", "kor", "orszag"].forEach((cat) => {
    const count = cards.filter((c) => c.dataset.category === cat).length;
    document.querySelector(`[data-count="${cat}"]`).textContent = count;
  });
  document.querySelector('[data-count="favorites"]').textContent = favorites.length;
}

function renderCards() {
  const query = normalizeText(searchInput.value.trim());
  let visible = 0;

  cards.forEach((card) => {
    const id = card.dataset.id;
    const category = card.dataset.category;
    const text = normalizeText(`${card.querySelector("h3").textContent} ${card.dataset.topic}`);

    const matchesCategory =
        activeFilter === "all" ||
        (activeFilter === "favorites" && favorites.includes(id)) ||
        category === activeFilter;

    const matchesQuery = !query || text.includes(query);
    const show = matchesCategory && matchesQuery;

    card.classList.toggle("hidden", !show);
    if (show) visible++;
  });

  resultCount.textContent = `${visible} feladatlap`;
  emptyState.classList.toggle("hidden", visible > 0);
}

cards.forEach((card) => {
  const id = card.dataset.id;
  const favBtn = card.querySelector(".fav-btn");
  const dlBtn = card.querySelector(".dl-btn");

  if (favorites.includes(id)) {
    favBtn.classList.add("active");
    favBtn.innerHTML = "&#9733;";
  }

  if (downloads.includes(id)) {
    dlBtn.classList.add("done");
    dlBtn.textContent = "Letöltve";
  }

  favBtn.onclick = () => {
    if (favorites.includes(id)) {
      favorites = favorites.filter((item) => item !== id);
      favBtn.classList.remove("active");
      favBtn.innerHTML = "&#9734;";
    } else {
      favorites.push(id);
      favBtn.classList.add("active");
      favBtn.innerHTML = "&#9733;";
    }
    saveList(favKey, favorites);
    updateCounts();
    renderCards();
  };

  dlBtn.onclick = () => {
    if (!downloads.includes(id)) {
      downloads.push(id);
      saveList(dlKey, downloads);
    }
    dlBtn.classList.add("done");
    dlBtn.textContent = "Letöltve";
  };
});

filterButtons.forEach((btn) => {
  btn.onclick = () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    activeHeading.textContent = btn.querySelector("span").textContent;
    renderCards();
  };
});

searchInput.oninput = renderCards;

document.getElementById("resetFilters").onclick = () => {
  searchInput.value = "";
  activeFilter = "all";
  filterButtons.forEach((b) => b.classList.toggle("active", b.dataset.filter === "all"));
  activeHeading.textContent = "Összes feladatlap";
  renderCards();
};

const dialog = document.getElementById("profileDialog");
const nameInput = document.getElementById("profileName");
const emailInput = document.getElementById("profileEmail");
const passInput = document.getElementById("profilePass");
const message = document.getElementById("profileMessage");

profileButton.onclick = () => {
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

dialog.onclick = (e) => {
  if (e.target === dialog) {
    dialog.close();
  }
};

document.getElementById("profileForm").onsubmit = (e) => {
  e.preventDefault();
  const users = getUsers();
  const user = users.find((u) => u.name === currentName);

  if (user) {
    user.email = emailInput.value.trim();
    if (passInput.value) {
      user.pass = passInput.value;
    }
    saveUsers(users);
    message.textContent = "Az adataid mentve.";
  }
};

updateCounts();
renderCards();