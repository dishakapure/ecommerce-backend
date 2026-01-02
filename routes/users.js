import db from "../database.js";

function userRoutes(fastify, options) {

  // CREATE USER
  fastify.post("/", (request, reply) => {
  const { user_id, user_name, user_address, user_contact } = request.body;

  db.get(
    "SELECT user_id FROM user WHERE user_id = ?",
    [user_id],
    (err, row) => {
      if (err) return reply.status(500).send({ error: err.message });

      if (row) {
        return reply.status(409).send({
          error: "User ID already exists"
        });
      }

      db.run(
        `INSERT INTO user (user_id, user_name, user_address, user_contact)
         VALUES (?, ?, ?, ?)`,
        [user_id, user_name, user_address, user_contact],
        (err) => {
          if (err) return reply.status(500).send({ error: err.message });

          reply.status(201).send({
            message: "User created successfully",
            user_id
          });
        }
      );
    }
  );
});


  // GET ALL USERS
  fastify.get("/", (request, reply) => {
    db.all("SELECT * FROM user", (err, rows) => {
      if (err) {
        reply.status(500).send({ error: err.message });
        return;
      }
      reply.send(rows);
      return;
    });
  });

  // GET USER BY ID
  fastify.get("/:user_id", (request, reply) => {
    const { user_id } = request.params;

    db.get(
      "SELECT * FROM user WHERE user_id = ?",
      [Number(user_id)],
      (err, row) => {
        if (err) {
          reply.status(500).send({ error: err.message });
          return;
        }

        if (!row) {
          reply.status(404).send({ message: "User not found" });
          return;
        }

        console.log("Requested User's Details:", row);
        reply.send(row);
        return;
      }
    );
  });

  // DELETE USER
  fastify.delete("/:user_id", (request, reply) => {
    const { user_id } = request.params;

    db.run(
      "DELETE FROM user WHERE user_id = ?",
      [user_id],
      function (err) {
        if (err) {
          reply.status(500).send({ error: err.message });
          return;
        }

        reply.send({ message: "User deleted successfully" });
        return;
      }
    );
  });

  // UPDATE USER
  fastify.put("/:user_id", (request, reply) => {
    const { user_id } = request.params;
    const { user_name, user_address, user_contact } = request.body;

    db.run(
      "UPDATE user SET user_name = ?, user_address = ?, user_contact = ? WHERE user_id = ?",
      [user_name, user_address, user_contact, user_id],
      function (err) {
        if (err) {
          reply.status(500).send({ error: err.message });
          return;
        }

        if (this.changes === 0) {
          reply.status(404).send({ message: "User not found" });
          return;
        }

        reply.send({
          user_id,
          user_name,
          user_address,
          user_contact,
        });
        return;
      }
    );
  });
}

export default userRoutes;
