import { useEffect, useSyncExternalStore } from "react";
import api from "../services/http";
import { socket } from "../services/socket";

// Estado compartido por todos los componentes que usan useNotifications:
// una sola carga de /notifications y un solo listener del socket, aunque el
// hook se monte en varios lugares (layout, campana, dropdown, modal).
let state = { notifications: [], unread: 0 };
const listeners = new Set();
let loaded = false;
let loading = null;
let socketBound = false;

function setState(next) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

async function load() {
  if (loading) return loading;
  loading = (async () => {
    try {
      const { data } = await api.get("/notifications");
      const list = Array.isArray(data?.notifications) ? data.notifications : [];
      setState({ notifications: list, unread: list.filter((n) => !n.read).length });
      loaded = true;
    } catch (e) {
      console.error("Error cargando notificaciones", e);
    } finally {
      loading = null;
    }
  })();
  return loading;
}

function handleNewNotification(notif) {
  if (state.notifications.some((n) => n.id === notif.id)) return;
  setState({
    notifications: [notif, ...state.notifications],
    unread: state.unread + (notif?.read ? 0 : 1),
  });
}

function bindSocket() {
  if (socketBound) return;
  socketBound = true;
  socket.on("notification:new", handleNewNotification);
  if (!socket.connected) socket.connect();
}

async function markAllAsRead() {
  try {
    await api.patch("/notifications/read-all");
    setState({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unread: 0,
    });
  } catch (e) {
    console.error("Error marcando notificaciones", e);
  }
}

export function useNotifications() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot);

  useEffect(() => {
    bindSocket();
    if (!loaded) load();
  }, []);

  return {
    notifications: snapshot.notifications,
    unread: snapshot.unread,
    markAllAsRead,
    reloadNotifications: load,
  };
}
