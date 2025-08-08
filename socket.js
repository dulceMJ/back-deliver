io.on("connection", (socket) => {
  socket.on("join", ({ userId, role }) => {
    if (role === "delivery") {
      socket.join(`delivery-${userId}`);
    } else if (role === "admin") {
      socket.join("admins");
    }
  });

  socket.on("locationUpdate", ({ userId, coords }) => {
    // Guardar en DB
    saveLocationToDB(userId, coords);
    // Enviar a admins
    io.to("admins").emit("locationUpdate", { userId, coords });
  });
});
