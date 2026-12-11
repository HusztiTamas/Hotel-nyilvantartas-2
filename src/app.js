const API_URL = "http://localhost:3000/hotelek";

export async function getHotelek() {
  const response = await fetch(API_URL);
  const hotelek = await response.json();
  return hotelek;
}

export async function postHotel(ujHotel) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(ujHotel),
  });
  return response.ok;
}

export async function deleteHotel(id) {
  const response = await fetch(API_URL + "/" + id, {
    method: "DELETE",
  });
  return response.ok;
}
export async function patchHotel(id, adat) {
  const response = await fetch(API_URL + "/" + id, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(adat),
  });

  return response.ok;
}
