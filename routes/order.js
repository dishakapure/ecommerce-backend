import db from "../database.js";

async function orderRoutes(fastify, options) {

  // CREATE ORDER
  fastify.post("/", async (request, reply) => {
    const { order_id, user_id, product_id } = request.body;

    const sql = `
      INSERT INTO orders (order_id, user_id, product_id)
      VALUES (?, ?, ?)
    `;

    db.run(sql, [order_id, user_id, product_id], function (err) {
      if (err) {
        return reply.status(500).send({ error: err.message });
      }

      reply.status(201).send({
        message: "Order successfully created",
        order_id,
        user_id,
        product_id
      });
    });
  });

  // 🔴 USER ORDERS (MUST COME BEFORE :order_id)
  fastify.get("/user/:user_id", (request, reply) => {
    const { user_id } = request.params;

    const sql = `
      SELECT 
        o.order_id,
        p.product_name,
        p.product_price
      FROM orders o
      JOIN product p ON o.product_id = p.product_id
      WHERE o.user_id = ?
    `;

    db.all(sql, [user_id], (err, rows) => {
      if (err) return reply.status(500).send({ error: err.message });
      reply.send(rows || []);
    });
  });

  // 🔵 GET ORDER BY ID
  fastify.get("/:order_id", (request, reply) => {
    const { order_id } = request.params;

    const sql = `
      SELECT 
        o.order_id,
        u.user_name,
        u.user_contact,
        u.user_address,
        p.product_name,
        p.product_price,
        cp.quantity
      FROM orders o
      JOIN user u ON o.user_id = u.user_id
      JOIN cart c ON c.user_id = u.user_id
      JOIN cart_products cp 
        ON cp.cart_id = c.cart_id
        AND cp.product_id = o.product_id
      JOIN product p ON p.product_id = o.product_id
      WHERE o.order_id = ?
    `;

    db.get(sql, [order_id], (err, row) => {
      if (err) return reply.status(500).send({ error: err.message });
      if (!row) return reply.status(404).send({ error: "Order not found" });
      reply.send(row);
    });
  });

  // DELETE ORDER
  fastify.delete("/:order_id", (request, reply) => {
    const { order_id } = request.params;

    db.run(
      "DELETE FROM orders WHERE order_id = ?",
      [order_id],
      function (err) {
        if (err) return reply.status(500).send({ error: err.message });
        if (this.changes === 0) {
          return reply.status(404).send({ message: "Order not found" });
        }
        reply.send({ message: "Order deleted successfully" });
      }
    );
  });
}

export default orderRoutes;
