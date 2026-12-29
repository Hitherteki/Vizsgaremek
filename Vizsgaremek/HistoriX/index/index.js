const urlap = document.getElementById("fiokUrlap");
const { azonosito, email, jelszo, ujJelszo, kuldes } = urlap.elements;
const urlapValtas = document.getElementById("urlapValtas");
const jelszoKapcsolo = document.getElementById("jelszoKapcsolo");
const vendegLink = document.getElementById("vendegLink");
const hiba = document.getElementById("hiba");

const parameterek = new URLSearchParams(location.search);
const profil = parameterek.has("profil") ? profilBetoltese() : null;
let regisztracio = !profil && parameterek.has("regisztracio");

function fiokokBetoltese() {
  return JSON.parse(localStorage.getItem("historix.fiokok") || "[]");
}

function profilBetoltese() {
  const nev = sessionStorage.getItem("historix.nev");
  return fiokokBetoltese().find(fiok => fiok.nev === nev);
}

function tajekoztatoSzoveg() {
  if (regisztracio) return "A fiók ebben a böngészőben marad. Használj próbajelszót.";
  if (parameterek.has("letoltes")) return "Belépés után elindul a kiválasztott PDF letöltése.";
  if (parameterek.has("mentes") || parameterek.has("menteseim")) {
    return "A könyvjelzők használatához jelentkezz be.";
  }
  return "";
}

function urlapBeallitasa() {
  const belepes = !profil && !regisztracio;
  const cim = document.getElementById("urlapCim");
  document.getElementById("azonositoCimke").textContent = belepes
    ? "Felhasználónév vagy e-mail-cím"
    : "Felhasználónév";
  document.getElementById("emailSor").hidden = belepes;
  email.disabled = belepes;
  email.required = !belepes;

  if (profil) {
    cim.textContent = "Profilom";
    kuldes.textContent = "Változtatások mentése";
    azonosito.value = profil.nev;
    azonosito.readOnly = true;
    email.value = profil.email;
    document.getElementById("jelszoCimke").textContent = "Jelenlegi jelszó";
    document.getElementById("ujJelszoSor").hidden = false;
    ujJelszo.disabled = false;
    document.getElementById("fiokValaszto").hidden = true;
    vendegLink.querySelector("span").textContent = "Vissza a tananyagokhoz";
  } else {
    cim.textContent = regisztracio ? "Regisztráció" : "Bejelentkezés";
    kuldes.textContent = regisztracio ? "Fiók létrehozása" : "Bejelentkezés";
    document.getElementById("tajekoztato").textContent = tajekoztatoSzoveg();
    document.getElementById("kerdes").textContent = regisztracio ? "Már van fiókod?" : "Még nincs fiókod?";
    urlapValtas.textContent = regisztracio ? "Jelentkezz be" : "Regisztrálj";
    azonosito.maxLength = regisztracio ? 30 : 254;
    jelszo.minLength = regisztracio ? 8 : 1;
    jelszo.autocomplete = regisztracio ? "new-password" : "current-password";
    jelszo.placeholder = regisztracio ? "Legalább 8 karakter" : "";
  }
  document.title = "HistoriX | " + cim.textContent;
}

// A jelszó helyett a hozzá tartozó sót és a hash-t mentjük a fiókhoz.
async function jelszoHash(jelszoSzoveg, so) {
  const kodolo = new TextEncoder();
  const kulcs = await crypto.subtle.importKey(
    "raw", kodolo.encode(jelszoSzoveg), "PBKDF2", false, ["deriveBits"]
  );
  const beallitasok = {
    name: "PBKDF2",
    hash: "SHA-256",
    salt: kodolo.encode(so),
    iterations: 600_000
  };
  const bitek = await crypto.subtle.deriveBits(beallitasok, kulcs, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bitek)));
}

async function jelszoBeallitasa(fiok, jelszoSzoveg) {
  fiok.so = crypto.randomUUID();
  fiok.hash = await jelszoHash(jelszoSzoveg, fiok.so);
}

function emailEllenorzese(fiokok, sajatFiok) {
  const emailCim = email.value.trim().toLowerCase();
  if (fiokok.some(fiok => fiok !== sajatFiok && fiok.email === emailCim)) {
    throw new Error("Ez az e-mail-cím már foglalt.");
  }
  return emailCim;
}

async function fiokLetrehozasa(fiokok) {
  const nev = azonosito.value.trim();
  if (!/^[\p{L}0-9_.-]{3,30}$/u.test(nev)) {
    throw new Error("A név 3–30 betűből, számból, pontból, kötőjelből vagy aláhúzásból állhat.");
  }
  if (fiokok.some(fiok => fiok.nev.toLowerCase() === nev.toLowerCase())) {
    throw new Error("Ez a felhasználónév már foglalt.");
  }
  const ujFiok = { nev, email: emailEllenorzese(fiokok) };
  await jelszoBeallitasa(ujFiok, jelszo.value);
  fiokok.push(ujFiok);
  return ujFiok;
}

async function fiokEllenorzese(fiokok) {
  const keresettAzonosito = (profil ? profil.nev : azonosito.value.trim()).toLowerCase();
  const fiok = fiokok.find(felhasznalo =>
    felhasznalo.nev.toLowerCase() === keresettAzonosito || felhasznalo.email === keresettAzonosito
  );
  if (!fiok || await jelszoHash(jelszo.value, fiok.so) !== fiok.hash) {
    throw new Error(profil ? "Hibás a jelenlegi jelszó." : "Hibás felhasználónév, e-mail-cím vagy jelszó.");
  }
  return fiok;
}

async function profilModositasa(fiokok, fiok) {
  fiok.email = emailEllenorzese(fiokok, fiok);
  if (ujJelszo.value) await jelszoBeallitasa(fiok, ujJelszo.value);
}

urlap.onsubmit = async esemeny => {
  esemeny.preventDefault();
  hiba.textContent = "";
  kuldes.disabled = true;
  urlapValtas.disabled = true;

  try {
    const fiokok = fiokokBetoltese();
    const fiok = regisztracio ? await fiokLetrehozasa(fiokok) : await fiokEllenorzese(fiokok);
    if (profil) await profilModositasa(fiokok, fiok);

    if (profil || regisztracio) {
      localStorage.setItem("historix.fiokok", JSON.stringify(fiokok));
    }
    sessionStorage.setItem("historix.nev", fiok.nev);
    sessionStorage.setItem("historix.feladat", location.search);
    location.replace(vendegLink.href);
  } catch (hibaUzenet) {
    hiba.textContent = hibaUzenet.message;
  } finally {
    kuldes.disabled = false;
    urlapValtas.disabled = false;
  }
};

urlapValtas.onclick = () => {
  regisztracio = !regisztracio;
  hiba.textContent = "";
  jelszo.value = "";
  jelszo.type = "password";
  jelszoKapcsolo.setAttribute("aria-pressed", "false");
  urlapBeallitasa();
  azonosito.focus();
};

jelszoKapcsolo.onclick = () => {
  const mutat = jelszo.type === "password";
  jelszo.type = mutat ? "text" : "password";
  jelszoKapcsolo.setAttribute("aria-pressed", mutat);
};

vendegLink.onclick = () => {
  if (!profil) sessionStorage.removeItem("historix.nev");
  sessionStorage.removeItem("historix.feladat");
};

urlapBeallitasa();
