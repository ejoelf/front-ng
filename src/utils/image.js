// Las fotos se guardan como data URL en la base y viajan en las respuestas de
// la API. Para que no pesen megas, se reducen al subirlas: lado mayor
// MAX_SIDE px en JPEG. Si el navegador no puede procesarlas, se usa el
// archivo original.
const MAX_SIDE = 1200;
const QUALITY = 0.82;

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || ""));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function fileToDataUrl(file) {
  const original = await readAsDataUrl(file);

  if (!String(file?.type || "").startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return original;
  }

  try {
    const img = await loadImage(original);
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff"; // fondo para PNG con transparencia
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const compressed = canvas.toDataURL("image/jpeg", QUALITY);
    return compressed.length < original.length ? compressed : original;
  } catch {
    return original;
  }
}
