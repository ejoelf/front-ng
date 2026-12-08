import { io } from "socket.io-client";

const API_URL = import.meta.env.VITE_API_BASE_URL;

// limpia /api al final de forma segura
const SOCKET_URL = API_URL?.replace(/\/api\/?$/, "");

export const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  withCredentials: true,
  // Se conecta desde el panel (useNotifications), no al cargar el sitio público.
  autoConnect: false,
  // El backend solo acepta sockets del panel con sesión. La función se evalúa
  // en cada (re)conexión, así toma el token vigente después del login/refresh.
  auth: (cb) => cb({ token: localStorage.getItem("nd_access_token") || "" }),
});

socket.on("connect", () => {
  console.log("🟢 Socket conectado:", socket.id);
  
});

socket.on("disconnect", () => {
  console.log("🔴 Socket desconectado");

});