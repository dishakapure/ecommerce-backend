import db from "../database.js";

async function productRoutes(fastify, options) {


// insert data into product
  // http://localhost:3000/product/
  fastify.post('/', async (request, reply) => {
    const {product_id, product_name, product_description, product_price } = request.body;
    console.log("Received POST request :", {product_id, product_name, product_description, product_price});
    const sql = 'INSERT INTO product (product_id,product_name,product_description,product_price) VALUES (?, ?,?,?)';

    db.run(sql, [product_id, product_name, product_description, product_price], function (err) {
      if (err) return reply.status(500).send({ error: err.message });
      reply.status(201).send({ id: this.lastID, product_id, product_name, product_description, product_price });
    });
  });

  // Read from product                           
fastify.get('/', async (request, reply) => {
  try {
    const rows = await new Promise((resolve, reject) => {
      db.all('SELECT * FROM product', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    reply.send(rows); // rows is an array of products
  } catch (err) {
    reply.status(500).send({ error: err.message });
  }
});

// read from specific  
  fastify.get('/:product_id', (request, reply) => {
    const {product_id} = request.params;
    db.get('SELECT * FROM product WHERE product_id = ?', [product_id], (err, row) => {
      if(err){
        reply.status(500).send({error: err.message});
        return;
      }
      if(!row) {
        reply.status(404).send({message: "Product not found"});
        return;
      }
      reply.send(row);
      console.log("Requested Product Details:", row);

        });
  });


  //update specific product details
  fastify.put('/:product_id', (request, reply) => {
    const {product_id} =  request.params;
    const { product_name, product_description, product_price} = request.body;
    db.run('UPDATE product SET product_name = ?, product_description =?, product_price =? WHERE product_id =?', [ product_name, product_description, product_price, product_id], function(err) {
if (err) {
                return reply.status(500).send({ error: err.message });
            }
            if (this.changes === 0) {
                return reply.status(404).send({ message: 'Item not found' });
            } 
            reply.send({product_id, product_name, product_description, product_price});
    });
  });

//delete specific product
fastify.delete('/:product_id',(request, reply) => {
  const {product_id} = request.params;
  db.run('DELETE FROM product WHERE product_id = ?', [product_id], (err, row) => {
    if(err) {
      reply.status(500).send({error: err.message});
      return;
    }
    reply.send(row);
    console.log("Product deleted");
  });
});


}
export default productRoutes;
