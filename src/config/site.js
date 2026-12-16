// Datos fijos del sitio que no se cargan desde el panel.
// Precios, servicios, equipo (fotos, bios), horarios y dirección vienen del panel.

export const SITE = {
  phoneDisplay: "+54 358 573-7060",
  phoneTel: "+543585737060",
  whatsapp: "543585737060",
  email: "contacto@nicogaliciastylistmens.com",
  instagramUser: "nico.galicia",
  instagramUrl: "https://www.instagram.com/nico.galicia/",
  nexoUrl: "https://nexodigital-ix6r.onrender.com/",
  googlePlaceId: "ChIJuyCt4h3_zZUR7V_-2jNWgGU",
  fallbackAddress: "General Paz 16, Las Higueras, Río Cuarto, Córdoba, Argentina",
};

export const waUrl = (text) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const GOOGLE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${SITE.googlePlaceId}`;
export const GOOGLE_MAPS_URL = `https://www.google.com/maps/place/?q=place_id:${SITE.googlePlaceId}`;

// Reseñas de Google. Pegar acá el texto original y el nombre del autor
// tal como aparecen en el perfil (pendiente de cargar los originales).
export const REVIEWS = {
  rating: 5,
  count: 11,
  items: [
    { text: "¡Excelente atención! Los chicos son muy copados. ¡Súper recomendable!", author: "Cliente" },
    { text: "Más que un peluquero, un amigo. Excelente atención, amable y profesional.", author: "Cliente" },
    { text: "Peluquería de calidad, buen precio.", author: "Cliente" },
  ],
};
