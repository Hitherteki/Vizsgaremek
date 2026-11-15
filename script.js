const UTVONALAK = {
  kezdolap: "#/",
  feladatok: "#/feladatok",
  korszakok: "#/korszakok"
};

const FELADAT_UTVONAL_MINTA = /^#\/feladat\/(\d+)$/;
const MIN_KERESES_HOSSZ = 2;
const MAX_JAVASLAT = 8;
const MIN_JELSZO_HOSSZ = 6;
const BETOLTES_IDOTARTAM = 1400;

const ALAPERTELMEZETT_SZURO = {
  kereses: "",
  korszak: "",
  tipus: "mind",
  csakMegoldassal: false,
  rendezes: "legujabb",
  cimke: ""
};

const SZURO_MEZOK = [
  { elemId: "sz-kereses", kulcs: "kereses", esemeny: "input", tulajdonsag: "value" },
  { elemId: "sz-korszak", kulcs: "korszak", esemeny: "change", tulajdonsag: "value" },
  { elemId: "sz-tipus", kulcs: "tipus", esemeny: "change", tulajdonsag: "value" },
  { elemId: "sz-rendezes", kulcs: "rendezes", esemeny: "change", tulajdonsag: "value" },
  { elemId: "sz-megoldas", kulcs: "csakMegoldassal", esemeny: "change", tulajdonsag: "checked" }
];

const RENDEZOK = {
  legujabb: (a, b) => b.datum.localeCompare(a.datum),
  legregebbi: (a, b) => a.datum.localeCompare(b.datum),
  nepszeru: (a, b) => b.letoltes - a.letoltes,
  nev: (a, b) => a.cim.localeCompare(b.cim, "hu")
};

const HTML_KARAKTEREK = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;"
};

let szuro = { ...ALAPERTELMEZETT_SZURO };
let bejelentkezettFelhasznalo = null;

const elem = (id) => document.getElementById(id);

function normalizal(szoveg) {
  return szoveg
    .toLocaleLowerCase("hu")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function escapeHtml(ertek) {
  return String(ertek).replace(/[&<>"]/g, (karakter) => HTML_KARAKTEREK[karakter]);
}

function korszakNev(korszakId) {
  const korszak = KORSZAKOK.find((elem) => elem.id === korszakId);
  return korszak ? korszak.nev : "";
}

function datumSzoveg(datum) {
  return datum.replaceAll("-", ".");
}

function szuroAlaphelyzetre(modositasok = {}) {
  szuro = { ...ALAPERTELMEZETT_SZURO, ...modositasok };
}

function illeszkedikAKeresesre(feladat, keresettSzoveg) {
  const kifejezes = normalizal(keresettSzoveg.trim()).replace(/^#/, "");

  if (!kifejezes) {
    return true;
  }

  const kereshetoSzovegek = [
    feladat.cim,
    korszakNev(feladat.korszak),
    ...feladat.tagok
  ];

  return kereshetoSzovegek.some((szoveg) => normalizal(szoveg).includes(kifejezes));
}

function szurtFeladatok() {
  return FELADATOK
    .filter((feladat) => !szuro.korszak || feladat.korszak === szuro.korszak)
    .filter((feladat) => szuro.tipus === "mind" || feladat.tipus === szuro.tipus)
    .filter((feladat) => !szuro.csakMegoldassal || feladat.megoldas)
    .filter((feladat) => !szuro.cimke || feladat.tagok.includes(szuro.cimke))
    .filter((feladat) => illeszkedikAKeresesre(feladat, szuro.kereses))
    .sort(RENDEZOK[szuro.rendezes]);
}

function aktivSzurokLista() {
  const lista = [];

  if (szuro.kereses) {
    lista.push({ kulcs: "kereses", felirat: `Keresés: ${szuro.kereses}` });
  }

  if (szuro.korszak) {
    lista.push({ kulcs: "korszak", felirat: `Korszak: ${korszakNev(szuro.korszak)}` });
  }

  if (szuro.tipus !== ALAPERTELMEZETT_SZURO.tipus) {
    lista.push({ kulcs: "tipus", felirat: `Típus: ${szuro.tipus.toUpperCase()}` });
  }

  if (szuro.cimke) {
    lista.push({ kulcs: "cimke", felirat: `Címke: ${szuro.cimke}` });
  }

  if (szuro.csakMegoldassal) {
    lista.push({ kulcs: "csakMegoldassal", felirat: "Csak megoldással" });
  }

  return lista;
}

function szuroMezokFrissitese() {
  SZURO_MEZOK.forEach(({ elemId, kulcs, tulajdonsag }) => {
    elem(elemId)[tulajdonsag] = szuro[kulcs];
  });
}

function szuroTorlese(kulcs) {
  szuro[kulcs] = ALAPERTELMEZETT_SZURO[kulcs];
  szuroMezokFrissitese();
  feladatokMegjelenitese();
}

function hitelesitesGombokSablon() {
  if (bejelentkezettFelhasznalo) {
    return `
      <span class="felhasznalo">Bejelentkezve: <strong>${escapeHtml(bejelentkezettFelhasznalo)}</strong></span>
      <button type="button" class="gomb gomb-halvany" data-muvelet="kilepes">Kilépés</button>
    `;
  }

  return `
    <button type="button" class="gomb gomb-halvany" data-ablak-megnyitas="belepes-ablak">Belépés</button>
    <button type="button" class="gomb gomb-kiemelt" data-ablak-megnyitas="reg-ablak">Regisztráció</button>
  `;
}

function hitelesitesFrissitese() {
  elem("auth-gombok").innerHTML = hitelesitesGombokSablon();
}

function javaslatSablon(feladat) {
  return `
    <a href="#/feladat/${feladat.id}">
      <span class="talalat-cim">${escapeHtml(feladat.cim)}</span>
      <span class="talalat-meta">${escapeHtml(korszakNev(feladat.korszak))} · ${feladat.letoltes} letöltés</span>
      <span class="talalat-tagok">${escapeHtml(feladat.tagok.join(" "))}</span>
    </a>
  `;
}

function javaslatokBezarasa() {
  elem("kezdolap-talalatok").classList.remove("nyitva");
}

function javaslatokFrissitese() {
  const doboz = elem("kezdolap-talalatok");
  const kifejezes = elem("kezdolap-mezo").value.trim();

  if (kifejezes.length < MIN_KERESES_HOSSZ) {
    doboz.innerHTML = "";
    javaslatokBezarasa();
    return;
  }

  const talalatok = FELADATOK
    .filter((feladat) => illeszkedikAKeresesre(feladat, kifejezes))
    .slice(0, MAX_JAVASLAT);

  doboz.innerHTML = talalatok.length
    ? talalatok.map(javaslatSablon).join("")
    : `<div class="nincs">Nincs találat erre: ${escapeHtml(kifejezes)}</div>`;

  doboz.classList.add("nyitva");
}

function statisztikaMegjelenitese() {
  const osszesLetoltes = FELADATOK.reduce((osszeg, feladat) => osszeg + feladat.letoltes, 0);

  const adatok = [
    { ertek: FELADATOK.length, felirat: "feladatlap" },
    { ertek: KORSZAKOK.length, felirat: "korszak" },
    { ertek: osszesLetoltes.toLocaleString("hu"), felirat: "letöltés" }
  ];

  elem("statisztika").innerHTML = adatok
    .map(({ ertek, felirat }) => `
      <div class="statisztika-kartya">
        <strong>${ertek}</strong>
        <span>${felirat}</span>
      </div>
    `)
    .join("");
}

function feladatSorSablon(feladat) {
  const megoldasJelzes = feladat.megoldas
    ? '<span class="megoldas-van">Van</span>'
    : '<span class="megoldas-nincs">Nincs</span>';

  return `
    <tr>
      <td>
        <a class="feladat-cim" href="#/feladat/${feladat.id}">${escapeHtml(feladat.cim)}</a>
        <span class="feladat-tagok">${escapeHtml(feladat.tagok.join(" "))}</span>
      </td>
      <td>${escapeHtml(korszakNev(feladat.korszak))}</td>
      <td><span class="tipus-jelolo ${feladat.tipus}">${feladat.tipus.toUpperCase()}</span></td>
      <td>${megoldasJelzes}</td>
      <td class="rejt-mobil">${escapeHtml(feladat.feltolto)}</td>
      <td class="rejt-mobil">${feladat.letoltes}</td>
      <td class="rejt-mobil">${datumSzoveg(feladat.datum)}</td>
    </tr>
  `;
}

function aktivSzurokMegjelenitese() {
  elem("aktiv-szurok").innerHTML = aktivSzurokLista()
    .map(({ kulcs, felirat }) => `
      <button type="button" class="szurosszev" data-szuro="${kulcs}" aria-label="Szűrő törlése: ${escapeHtml(felirat)}">
        ${escapeHtml(felirat)} <span aria-hidden="true">×</span>
      </button>
    `)
    .join("");
}

function uresAllapotFrissitese(feladatokSzama) {
  const uzenet = elem("feladat-ures");
  uzenet.classList.toggle("nyitva", feladatokSzama === 0);
  uzenet.textContent = feladatokSzama === 0
    ? "Nincs a keresésnek megfelelő feladat. Próbáld módosítani a szűrőket."
    : "";
}

function feladatokMegjelenitese() {
  const feladatok = szurtFeladatok();

  elem("feladat-tabla-test").innerHTML = feladatok.map(feladatSorSablon).join("");
  elem("talalat-szam").textContent = feladatok.length;
  uresAllapotFrissitese(feladatok.length);
  aktivSzurokMegjelenitese();
}

function korszakCsoportok() {
  return KORSZAKOK.reduce((csoportok, korszak) => {
    const csoport = csoportok.find((elem) => elem.nev === korszak.csoport);

    if (csoport) {
      csoport.korszakok.push(korszak);
    } else {
      csoportok.push({ nev: korszak.csoport, korszakok: [korszak] });
    }

    return csoportok;
  }, []);
}

function korszakKartyaSablon(korszak) {
  const darab = FELADATOK.filter((feladat) => feladat.korszak === korszak.id).length;

  return `
    <a class="korszak-kartya" href="#/feladatok" data-korszak="${korszak.id}">
      ${escapeHtml(korszak.nev)}
      <span class="korszak-darab">${darab} feladat</span>
    </a>
  `;
}

function korszakokMegjelenitese() {
  elem("korszak-lista").innerHTML = korszakCsoportok()
    .map((csoport) => `
      <h2 class="csoport-fej">${escapeHtml(csoport.nev)}</h2>
      ${csoport.korszakok.map(korszakKartyaSablon).join("")}
    `)
    .join("");
}

function reszletSablon(feladat) {
  const megoldasSzoveg = feladat.megoldas ? " megoldással" : "";
  const tagok = feladat.tagok
    .map((cimke) => `<a href="#/feladatok" data-cimke="${escapeHtml(cimke)}">${escapeHtml(cimke)}</a>`)
    .join("");

  return `
    <a class="reszlet-vissza" href="#/feladatok">← Vissza a feladatokhoz</a>
    <h1 class="reszlet-cim">${escapeHtml(feladat.cim)}</h1>
    <div class="reszlet-meta">
      <span>Korszak: <strong>${escapeHtml(korszakNev(feladat.korszak))}</strong></span>
      <span>Feltöltő: <strong>${escapeHtml(feladat.feltolto)}</strong></span>
      <span>Feltöltve: <strong>${datumSzoveg(feladat.datum)}</strong></span>
      <span><strong>${feladat.letoltes}</strong> letöltés</span>
    </div>
    <div class="reszlet-tagok">${tagok}</div>
    <p class="reszlet-leiras">${escapeHtml(feladat.leiras)}</p>
    <button type="button" class="gomb gomb-kiemelt" id="letoltes-gomb">
      Letöltés (${feladat.tipus.toUpperCase()}${megoldasSzoveg})
    </button>
    <p class="reszlet-megjegyzes" id="letoltes-megjegyzes" role="status"></p>
  `;
}

function reszletMegjelenitese(feladatId) {
  const feladat = FELADATOK.find((elem) => elem.id === feladatId);

  if (!feladat) {
    location.hash = UTVONALAK.feladatok;
    return;
  }

  elem("reszlet-tartalom").innerHTML = reszletSablon(feladat);
}

function aktivOldalBeallitasa(oldalAzonosito) {
  document.querySelectorAll(".oldal").forEach((oldal) => oldal.classList.remove("aktiv"));
  elem(`oldal-${oldalAzonosito}`).classList.add("aktiv");
}

function menuKijelolese(oldalAzonosito) {
  document.querySelectorAll(".fomenu a").forEach((link) => {
    if (link.dataset.oldal === oldalAzonosito) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function utvonalKezelese() {
  const hash = location.hash || UTVONALAK.kezdolap;
  const reszletEgyezes = hash.match(FELADAT_UTVONAL_MINTA);

  javaslatokBezarasa();

  if (hash === UTVONALAK.kezdolap) {
    aktivOldalBeallitasa("kezdolap");
    menuKijelolese("kezdolap");
  } else if (hash === UTVONALAK.korszakok) {
    aktivOldalBeallitasa("korszakok");
    menuKijelolese("korszakok");
    korszakokMegjelenitese();
  } else if (reszletEgyezes) {
    aktivOldalBeallitasa("reszlet");
    menuKijelolese("feladatok");
    reszletMegjelenitese(Number(reszletEgyezes[1]));
  } else {
    aktivOldalBeallitasa("feladatok");
    menuKijelolese("feladatok");
    szuroMezokFrissitese();
    feladatokMegjelenitese();
  }

  window.scrollTo(0, 0);
}

function ablakMegnyitasa(ablakId) {
  elem(ablakId).showModal();
}

function ablakBezarasa(ablakId) {
  elem(ablakId).close();
}

function forrasEgyebLathatosaga(urlapAdat) {
  const egyebKivalasztva = urlapAdat.get("forras") === "egyeb";
  const mezo = elem("reg-forras-egyeb-mezo");

  mezo.classList.toggle("lathato", egyebKivalasztva);
  elem("reg-forras-egyeb").required = egyebKivalasztva;

  if (!egyebKivalasztva) {
    elem("reg-forras-egyeb").value = "";
  }
}

function regisztracioHibaja(urlapAdat) {
  if (String(urlapAdat.get("jelszo1")).length < MIN_JELSZO_HOSSZ) {
    return `A jelszó legalább ${MIN_JELSZO_HOSSZ} karakter legyen.`;
  }

  if (urlapAdat.get("jelszo1") !== urlapAdat.get("jelszo2")) {
    return "A két jelszó nem egyezik.";
  }

  if (urlapAdat.get("forras") === "egyeb" && !String(urlapAdat.get("forrasEgyeb")).trim()) {
    return "Ha egyéb lehetőséget választasz, írd le, honnan hallottál rólunk.";
  }

  return "";
}

function bejelentkezes(urlapAdat) {
  bejelentkezettFelhasznalo = String(urlapAdat.get("email")).split("@")[0];
}

function regisztracioKuldese(esemeny) {
  esemeny.preventDefault();

  const urlapAdat = new FormData(esemeny.target);
  const hiba = regisztracioHibaja(urlapAdat);

  elem("reg-hiba").textContent = hiba;

  if (hiba) {
    return;
  }

  bejelentkezettFelhasznalo = String(urlapAdat.get("nev"));
  ablakBezarasa("reg-ablak");
  esemeny.target.reset();
  forrasEgyebLathatosaga(new FormData(esemeny.target));
  hitelesitesFrissitese();
}

function letoltesKezelese() {
  const megjegyzes = elem("letoltes-megjegyzes");

  megjegyzes.classList.add("nyitva");
  megjegyzes.textContent = bejelentkezettFelhasznalo
    ? "A letöltés elkezdődött."
    : "A letöltéshez előbb jelentkezz be.";
}

function kezdolapiKeresesKuldese(esemeny) {
  esemeny.preventDefault();
  szuroAlaphelyzetre({ kereses: elem("kezdolap-mezo").value.trim() });

  if (location.hash === UTVONALAK.feladatok) {
    utvonalKezelese();
  } else {
    location.hash = UTVONALAK.feladatok;
  }
}

function nepszeruKeresesKivalasztasa(esemeny) {
  esemeny.preventDefault();

  const mezo = elem("kezdolap-mezo");
  mezo.value = esemeny.currentTarget.dataset.q;
  mezo.focus();
  javaslatokFrissitese();
}

function korszakValasztoFeltoltese() {
  const valaszto = elem("sz-korszak");

  KORSZAKOK.forEach((korszak) => {
    const opcio = document.createElement("option");
    opcio.value = korszak.id;
    opcio.textContent = korszak.nev;
    valaszto.appendChild(opcio);
  });
}

function szuroMezokBekotese() {
  SZURO_MEZOK.forEach(({ elemId, kulcs, esemeny, tulajdonsag }) => {
    elem(elemId).addEventListener(esemeny, (kivaltoEsemeny) => {
      szuro[kulcs] = kivaltoEsemeny.target[tulajdonsag];
      feladatokMegjelenitese();
    });
  });

  elem("aktiv-szurok").addEventListener("click", (esemeny) => {
    const gomb = esemeny.target.closest("[data-szuro]");

    if (gomb) {
      szuroTorlese(gomb.dataset.szuro);
    }
  });
}

function korszakLinkekBekotese() {
  elem("korszak-lista").addEventListener("click", (esemeny) => {
    const link = esemeny.target.closest("[data-korszak]");

    if (link) {
      szuroAlaphelyzetre({ korszak: link.dataset.korszak });
    }
  });
}

function reszletEsemenyekBekotese() {
  elem("reszlet-tartalom").addEventListener("click", (esemeny) => {
    const cimkeLink = esemeny.target.closest("[data-cimke]");

    if (cimkeLink) {
      szuroAlaphelyzetre({ cimke: cimkeLink.dataset.cimke });
      return;
    }

    if (esemeny.target.closest("#letoltes-gomb")) {
      letoltesKezelese();
    }
  });
}

function hitelesitesEsemenyekBekotese() {
  document.addEventListener("click", (esemeny) => {
    const megnyito = esemeny.target.closest("[data-ablak-megnyitas]");
    const bezaro = esemeny.target.closest("[data-ablak-bezar]");
    const kilepes = esemeny.target.closest('[data-muvelet="kilepes"]');

    if (megnyito) {
      ablakMegnyitasa(megnyito.dataset.ablakMegnyitas);
    }

    if (bezaro) {
      ablakBezarasa(bezaro.dataset.ablakBezar);
    }

    if (kilepes) {
      bejelentkezettFelhasznalo = null;
      hitelesitesFrissitese();
    }
  });

  document.querySelectorAll("dialog").forEach((ablak) => {
    ablak.addEventListener("click", (esemeny) => {
      if (esemeny.target === ablak) {
        ablak.close();
      }
    });
  });

  elem("reg-forras").addEventListener("change", (esemeny) => {
    forrasEgyebLathatosaga(new FormData(esemeny.target.form));
  });

  elem("belepes-form").addEventListener("submit", (esemeny) => {
    esemeny.preventDefault();
    bejelentkezes(new FormData(esemeny.target));
    elem("belepes-hiba").textContent = "";
    ablakBezarasa("belepes-ablak");
    esemeny.target.reset();
    hitelesitesFrissitese();
  });

  elem("reg-form").addEventListener("submit", regisztracioKuldese);
}

function kezdolapEsemenyekBekotese() {
  elem("kezdolap-kereso").addEventListener("submit", kezdolapiKeresesKuldese);
  elem("kezdolap-mezo").addEventListener("input", javaslatokFrissitese);

  document.querySelectorAll(".nepszeru-keresesek a").forEach((link) => {
    link.addEventListener("click", nepszeruKeresesKivalasztasa);
  });

  document.addEventListener("click", (esemeny) => {
    if (!esemeny.target.closest(".kezdolap-kereso")) {
      javaslatokBezarasa();
    }
  });

  document.addEventListener("keydown", (esemeny) => {
    if (esemeny.key === "Escape") {
      javaslatokBezarasa();
    }
  });
}

function betoltoElrejtese() {
  const betolto = elem("betolto");

  if (betolto) {
    betolto.classList.add("elrejtve");
  }

  document.body.classList.remove("betoltes-alatt");
}

function inicializalas() {
  try {
    korszakValasztoFeltoltese();
    statisztikaMegjelenitese();
    hitelesitesFrissitese();

    kezdolapEsemenyekBekotese();
    szuroMezokBekotese();
    korszakLinkekBekotese();
    reszletEsemenyekBekotese();
    hitelesitesEsemenyekBekotese();

    window.addEventListener("hashchange", utvonalKezelese);
    utvonalKezelese();
  } finally {
    window.setTimeout(betoltoElrejtese, BETOLTES_IDOTARTAM);
  }
}

document.body.classList.add("betoltes-alatt");
inicializalas();