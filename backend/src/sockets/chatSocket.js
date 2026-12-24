const { userFromToken } = require("../middleware/auth");

// Each socket only ever joins the room of the user its token belongs to:
// letting clients name a room would let them read someone else's messages.
function registerChatSocket(io) {
  io.use(async (socket, next) => {
    try {
      const user = await userFromToken(socket.handshake.auth.token);
      if (!user) return next(new Error("Non autorisé"));
      socket.data.userId = user._id.toString();
      next();
    } catch {
      next(new Error("Non autorisé"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(socket.data.userId);
  });
}

module.exports = registerChatSocket;
