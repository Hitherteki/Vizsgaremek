// A fájlnév a PDF és a borítókép közös neve, kiterjesztés nélkül.
const tananyagok = [
  {
    fajlnev: "egyiptom", cim: "Az ókori Egyiptom",
    korszak: "Ókor", idoszak: "Kr. e. 3000 körül – Kr. e. 30",
    kulcsszavak: "Nílus piramis fáraó hieroglifa öntözés"
  },
  {
    fajlnev: "roma", cim: "Az ókori Róma",
    korszak: "Ókor", idoszak: "Kr. e. 753 – Kr. u. 476",
    kulcsszavak: "római birodalom légió köztársaság Caesar Augustus császár"
  },
  {
    fajlnev: "varak", cim: "Lovagok és várak",
    korszak: "Középkor", idoszak: "11–15. század",
    kulcsszavak: "várak lovagok hűbériség középkori vár ostrom"
  },
  {
    fajlnev: "reneszansz", cim: "A reneszánsz",
    korszak: "Kora újkor", idoszak: "14–16. század",
    kulcsszavak: "Firenze Itália Leonardo da Vinci humanizmus művészet"
  },
  {
    fajlnev: "felfedezesek", cim: "A nagy földrajzi felfedezések",
    korszak: "Kora újkor", idoszak: "15–16. század",
    kulcsszavak: "Kolumbusz Amerika hajózás Vasco da Gama 1492"
  },
  {
    fajlnev: "ipar", cim: "Az ipari forradalom",
    korszak: "Újkor", idoszak: "18–19. század",
    kulcsszavak: "gőzgép Anglia gyár vasút iparosodás"
  },
  {
    fajlnev: "francia", cim: "A francia forradalom",
    korszak: "Újkor", idoszak: "1789–1799",
    kulcsszavak: "Franciaország Bastille Párizs Napóleon"
  },
  {
    fajlnev: "1848", cim: "Az 1848–49-es szabadságharc",
    korszak: "Újkor", idoszak: "1848–1849",
    kulcsszavak: "Magyarország magyar forradalom március 15 Pest Kossuth Petőfi"
  },
  {
    fajlnev: "vilaghaboru", cim: "Az első világháború",
    korszak: "20. század", idoszak: "1914–1918",
    kulcsszavak: "I. világháború antant lövészárok Szarajevó 1. világháború"
  }
];

const kereso = document.getElementById("kereso");
const sorrend = document.getElementById("sorrend");
const korszakok = document.getElementById("korszakok");
const osszesTananyag = document.getElementById("osszesTananyag");
const menteseim = document.getElementById("menteseim");
const kartyaSablon = document.getElementById("kartyaSablon");
const uresLista = document.getElementById("uresLista");
const ertesites = document.getElementById("ertesites");

const belepesiOldal = "../index/index.html";
const felhasznalonev = sessionStorage.getItem("historix.nev");
const mentesKulcs = "historix.mentesek." + felhasznalonev;
const mentettFajlok = felhasznalonev ? localStorage.getItem(mentesKulcs) : null;
const mentesek = new Set(JSON.parse(mentettFajlok || "[]"));

let kivalasztottKorszak = "";
let csakMentettek = false;
let ertesitesIdozito;

function uzenetMutatasa(szoveg) {
  clearTimeout(ertesitesIdozito);
  ertesites.textContent = szoveg;
  ertesites.hidden = false;
  ertesitesIdozito = setTimeout(() => {
    ertesites.hidden = true;
  }, 2800);
}

function pdfLetoltese(fajlnev) {
  if (!felhasznalonev) {
    location.href = belepesiOldal + "?letoltes=" + fajlnev;
    return;
  }
  const link = document.createElement("a");
  link.href = "../pdf/" + fajlnev + ".pdf";
  link.download = "HistoriX-" + fajlnev + ".pdf";
  link.click();
}

function konyvjelzoValtasa(fajlnev) {
  if (mentesek.has(fajlnev)) {
    mentesek.delete(fajlnev);
    uzenetMutatasa("Eltávolítva a mentésekből.");
  } else {
    mentesek.add(fajlnev);
    uzenetMutatasa("Hozzáadva a mentésekhez.");
  }
  localStorage.setItem(mentesKulcs, JSON.stringify([...mentesek]));
}

function kartyaKeszitese(tananyag) {
  const kartya = kartyaSablon.content.firstElementChild.cloneNode(true);
  kartya.querySelector("img").src = "../kepek/" + tananyag.fajlnev + ".webp";
  kartya.querySelector(".korszak").textContent = tananyag.korszak;
  kartya.querySelector(".idoszak").textContent = tananyag.idoszak;
  kartya.querySelector("h3").textContent = tananyag.cim;

  const mentett = mentesek.has(tananyag.fajlnev);
  const konyvjelzo = kartya.querySelector(".konyvjelzo");
  konyvjelzo.title = mentett ? "Eltávolítás a mentésekből" : "Mentés későbbre";
  konyvjelzo.setAttribute("aria-label", konyvjelzo.title + " – " + tananyag.cim);
  konyvjelzo.setAttribute("aria-pressed", mentett);
  konyvjelzo.onclick = () => {
    if (!felhasznalonev) {
      location.href = belepesiOldal + "?mentes=" + tananyag.fajlnev;
      return;
    }
    konyvjelzoValtasa(tananyag.fajlnev);
    listaFrissitese();
  };

  const letoltes = kartya.querySelector(".letoltes");
  letoltes.setAttribute("aria-label", "Letöltés – " + tananyag.cim);
  letoltes.onclick = () => pdfLetoltese(tananyag.fajlnev);
  return kartya;
}

function ekezetNelkul(szoveg) {
  return szoveg.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function tananyagokSzurese() {
  const keresoszavak = ekezetNelkul(kereso.value.trim()).split(/\s+/);
  const talalatok = tananyagok.filter(tananyag => {
    if (csakMentettek && !mentesek.has(tananyag.fajlnev)) return false;
    if (kivalasztottKorszak && tananyag.korszak !== kivalasztottKorszak) return false;

    const { cim, korszak, idoszak, kulcsszavak } = tananyag;
    const leiras = ekezetNelkul([cim, korszak, idoszak, kulcsszavak].join(" "));
    return keresoszavak.every(szo => leiras.includes(szo));
  });

  if (sorrend.value === "ujabb") talalatok.reverse();
  if (sorrend.value === "cim") {
    talalatok.sort((elso, masodik) => elso.cim.localeCompare(masodik.cim, "hu"));
  }
  return talalatok;
}

function listaFrissitese() {
  const talalatok = tananyagokSzurese();
  document.getElementById("tananyagLista").replaceChildren(...talalatok.map(kartyaKeszitese));
  document.getElementById("talalatokSzama").textContent = talalatok.length + " tananyag";

  uresLista.hidden = talalatok.length > 0;
  if (uresLista.hidden) return;

  const nincsMentes = csakMentettek && mentesek.size === 0;
  uresLista.querySelector("h2").textContent = nincsMentes ? "Még nincs mentett tananyagod" : "Nincs találat";
  uresLista.querySelector("p").textContent = nincsMentes
    ? "A könyvjelzővel elmentheted a jegyzeteket."
    : "Próbálj más keresőszót vagy korszakot.";
}

function korszakValasztasa(korszak) {
  kivalasztottKorszak = korszak;
  for (const gomb of korszakok.children) {
    gomb.setAttribute("aria-pressed", gomb.dataset.korszak === korszak);
  }
  listaFrissitese();
}

function nezetValtasa(mentettNezet) {
  if (mentettNezet && !felhasznalonev) {
    location.href = belepesiOldal + "?menteseim";
    return;
  }
  csakMentettek = mentettNezet;
  osszesTananyag.setAttribute("aria-pressed", !csakMentettek);
  menteseim.setAttribute("aria-pressed", csakMentettek);
  kereso.value = "";
  korszakValasztasa("");
}

// A vendég által kiválasztott műveletet belépés után egyszer folytatjuk.
function belepesUtan() {
  const feladat = new URLSearchParams(sessionStorage.getItem("historix.feladat") || "");
  sessionStorage.removeItem("historix.feladat");
  if (feladat.has("profil")) uzenetMutatasa("A változtatásokat elmentettük.");

  const fajlnev = feladat.get("letoltes") || feladat.get("mentes");
  if (tananyagok.some(tananyag => tananyag.fajlnev === fajlnev)) {
    if (feladat.has("letoltes")) window.onload = () => pdfLetoltese(fajlnev);
    if (feladat.has("mentes") && !mentesek.has(fajlnev)) konyvjelzoValtasa(fajlnev);
  }
  nezetValtasa(feladat.has("menteseim"));
}

const korszakNevek = new Set(tananyagok.map(tananyag => tananyag.korszak));
for (const korszak of korszakNevek) {
  const gomb = document.createElement("button");
  gomb.textContent = korszak;
  gomb.dataset.korszak = korszak;
  korszakok.append(gomb);
}

korszakok.onclick = esemeny => {
  const gomb = esemeny.target.closest("button");
  if (gomb) korszakValasztasa(gomb.dataset.korszak);
};

kereso.oninput = listaFrissitese;
sorrend.onchange = listaFrissitese;
osszesTananyag.onclick = () => nezetValtasa(false);
menteseim.onclick = () => nezetValtasa(true);
uresLista.querySelector("button").onclick = () => nezetValtasa(false);

document.onkeydown = esemeny => {
  if (esemeny.key === "/" && esemeny.target !== kereso && !esemeny.ctrlKey && !esemeny.altKey) {
    esemeny.preventDefault();
    kereso.focus();
  }
};

if (felhasznalonev) {
  document.getElementById("vendegMenu").hidden = true;
  document.getElementById("felhasznaloMenu").hidden = false;
  document.querySelector("#profilLink span").textContent = felhasznalonev;
  belepesUtan();
} else {
  listaFrissitese();
}

document.getElementById("kijelentkezes").onclick = () => {
  sessionStorage.removeItem("historix.nev");
  location.replace(belepesiOldal);
};

window.onpageshow = esemeny => {
  if (esemeny.persisted) location.reload();
};
