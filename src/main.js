import "bootstrap/dist/css/bootstrap.min.css";
import "./style.css";
import { getHotelek, postHotel, deleteHotel, patchHotel } from "./app.js";

async function listazas() {
  const hotelek = await getHotelek();
  const hotelLista = document.getElementById("hotelLista");
  hotelLista.replaceChildren();

  hotelek.forEach((hotel) => {
    const tr = document.createElement("tr");
    const nev = document.createElement("td");
    nev.textContent = hotel.nev;
    const ar = document.createElement("td");
    const arSzoveg = document.createElement("span");
    arSzoveg.textContent = hotel.ar + "Ft";
    if (hotel.ar >= 30000) {
      arSzoveg.className = "text-danger fw-bold";
    } else {
      arSzoveg.className = "text-success";
    }
    const csokkentGomb = document.createElement("button");
    csokkentGomb.textContent = "-";
    csokkentGomb.className = "btn btn-danger btn-sm mx-2";
    csokkentGomb.addEventListener("click", () => {
      arModositas(hotel.id, hotel.ar - 1);
    });
    const novelGomb = document.createElement("button");
    novelGomb.textContent = "+";
    novelGomb.className = "btn btn-success btn-sm";
    novelGomb.addEventListener("click", () => {
      arModositas(hotel.id, hotel.ar + 1);
    });
    ar.appendChild(arSzoveg);
    ar.appendChild(csokkentGomb);
    ar.appendChild(novelGomb);

    const elerheto = document.createElement("td");
    const elerhetoGomb = document.createElement("button");
    if (hotel.elerheto) {
      elerhetoGomb.textContent = "Igen";
      elerhetoGomb.className = "btn btn-success";
    } else {
      elerhetoGomb.textContent = "Nem";
      elerhetoGomb.className = "btn btn-danger";
    }
    elerhetoGomb.addEventListener("click", () => {
      elerhetoModositas(hotel.id, hotel.elerheto);
    });
    elerheto.appendChild(elerhetoGomb);

    const csillagok = document.createElement("td");
    csillagok.textContent = "★".repeat(hotel.csillagok);
    csillagok.className = "text-warning fw-bold";

    const wellness = document.createElement("td");
    const wellnessGomb = document.createElement("button");
    if (hotel.wellness) {
      wellnessGomb.textContent = "Igen";
      wellnessGomb.className = "btn btn-success";
    } else {
      wellnessGomb.textContent = "Nem";
      wellnessGomb.className = "btn btn-danger";
    }
    wellnessGomb.addEventListener("click", () => {
      wellnessModositas(hotel.id, hotel.wellness);
    });
    wellness.appendChild(wellnessGomb);

    const muvelet = document.createElement("td");
    const torlesGomb = document.createElement("button");
    torlesGomb.textContent = "Törlés";
    torlesGomb.className = "btn btn-danger";

    torlesGomb.addEventListener("click", () => {
      torles(hotel.id);
    });

    muvelet.appendChild(torlesGomb);
    tr.appendChild(nev);
    tr.appendChild(ar);
    tr.appendChild(elerheto);
    tr.appendChild(csillagok);
    tr.appendChild(wellness);
    tr.appendChild(muvelet);
    hotelLista.appendChild(tr);
  });

  statisztika(hotelek);
}

async function hozzaadas(event) {
  event.preventDefault();
  const nev = document.getElementById("nev").value.trim();
  const ar = Number(document.getElementById("ar").value);
  const csillagok = Number(document.getElementById("csillagok").value);
  const elerheto = document.getElementById("elerheto").checked;
  const wellness = document.getElementById("wellness").checked;

  if (nev === "") {
    alert("Hibás hotelnév!");
    return;
  }

  if (!Number.isInteger(ar) || ar <= 0) {
    alert("Az ár pozitív egész szám legyen!");
    return;
  }

  if (!Number.isInteger(csillagok) || csillagok < 1 || csillagok > 5) {
    alert("A csillagok száma 1 és 5 közötti egész szám legyen!");
    return;
  }

  const ujHotel = {
    nev: nev,
    ar: ar,
    csillagok: csillagok,
    elerheto: elerheto,
    wellness: wellness,
  };

  const sikeres = await postHotel(ujHotel);

  if (sikeres) {
    document.getElementById("hotelForm").reset();
    await listazas();
  } else {
    alert("Nem jött össze!");
  }
}

async function torles(id) {
  if (confirm("Biztosan törlöd ezt a hotelt?")) {
    const sikeres = await deleteHotel(id);
    if (sikeres) {
      await listazas();
    } else {
      alert("Sikertelen törlés!");
    }
  }
}

async function elerhetoModositas(id, elerheto) {
  const sikeres = await patchHotel(id, {
    elerheto: !elerheto,
  });
  if (sikeres) {
    await listazas();
  } else {
    alert("Sikertelen módosítás!");
  }
}

async function wellnessModositas(id, wellness) {
  const sikeres = await patchHotel(id, {
    wellness: !wellness,
  });
  if (sikeres) {
    await listazas();
  } else {
    alert("Sikertelen wellness módosítás!");
  }
}

async function arModositas(id, ujAr) {
  if (ujAr < 1) {
    alert("Az ár nem lehet kisebb 1 Ft-nál!");
    return;
  }
  const sikeres = await patchHotel(id, {
    ar: ujAr,
  });
  if (sikeres) {
    await listazas();
  } else {
    alert("Sikertelen ármódosítás!");
  }
}

function statisztika(hotelek) {
  const darab = hotelek.length;
  let osszeg = 0;
  let elerhetoDb = 0;
  let wellnessDb = 0;
  hotelek.forEach((hotel) => {
    osszeg += hotel.ar;
    if (hotel.elerheto) {
      elerhetoDb++;
    }
    if (hotel.wellness) {
      wellnessDb++;
    }
  });
  let atlag = 0;
  if (darab > 0) {
    atlag = osszeg / darab;
  }

  document.getElementById("darab").textContent = darab;
  document.getElementById("osszeg").textContent = osszeg + "Ft";
  document.getElementById("atlag").textContent = atlag.toFixed(0) + "Ft";
  document.getElementById("elerhetoDb").textContent = elerhetoDb;
  document.getElementById("wellnessDb").textContent = wellnessDb;
}

document.addEventListener("DOMContentLoaded", () => {
  listazas();
  document.getElementById("hotelForm").addEventListener("submit", hozzaadas);
});