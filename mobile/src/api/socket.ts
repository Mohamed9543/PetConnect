import { io } from "socket.io-client";
import { API_URL } from "./client";
import { secureStorage } from "../utils/secureStorage";

// The server identifies the user from the token, read again on every
// (re)connection. The caller must disconnect the socket when done with it.
export function openSocket() {
  return io(API_URL.replace("/api", ""), {
    transports: ["websocket"],
    forceNew: true,
    auth: (send) => {
      secureStorage.getItem("token").then((token) => send({ token }));
    },
  });
}
