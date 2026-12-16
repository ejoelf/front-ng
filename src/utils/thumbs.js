// Miniaturas de las fotos del equipo para la reserva.
// Las fotos vienen como data URL y pueden pesar más de 1 MB; acá se
// reducen a un cuadrado chico y se guardan en el navegador.
const KEY = "ng_staff_thumbs";
const SIZE = 160;

export function readThumbs() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

function toThumb(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const s = Math.min(img.naturalWidth, img.naturalHeight);
        const canvas = document.createElement("canvas");
        canvas.width = SIZE;
        canvas.height = SIZE;
        // recorte cuadrado centrado, un poco hacia arriba (caras)
        const sx = (img.naturalWidth - s) / 2;
        const sy = Math.max(0, (img.naturalHeight - s) * 0.3);
        canvas.getContext("2d").drawImage(img, sx, sy, s, s, 0, 0, SIZE, SIZE);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

// Recibe la lista de staff (con photoUrl) y devuelve { id: miniatura }.
export async function buildThumbs(staff) {
  const out = { ...readThumbs() };
  for (const st of Array.isArray(staff) ? staff : []) {
    if (!st?.id || !st.photoUrl) continue;
    const t = await toThumb(st.photoUrl);
    if (t) out[st.id] = t;
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(out));
  } catch {
    // sin lugar: igual se muestran en esta visita
  }
  return out;
}
