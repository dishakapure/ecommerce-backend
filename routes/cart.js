import db from "../database.js";

async function cartRoutes(fastify, options) {
    //insert data into cart
    fastify.post('/', async (request , reply) => {
        const { user_id, products} = request.body;

        if (!user_id || !Array.isArray(products) || products.length === 0) {
    return reply.status(400).send({ error: "Invalid cart data" });
  }
        
  const findCartSql = `SELECT cart_id FROM cart WHERE user_id = ?`;

    db.get(findCartSql , [user_id], (err, cart) => {
        if (err) return reply.status(500).send({error: err.message});
        if (cart){
            insertProducts(cart.cart_id);
        } else {
            const createCartSql = `INSERT INTO cart (user_id) VALUES (?)`;
            db.run(createCartSql, [user_id], function (err){
                if (err) return reply.status(500).send({error: err.message});
                insertProducts(this.lastID);
            });
        }
    });
    function insertProducts(cart_id){

        const checkSql = `
        SELECT quantity FROM cart_products WHERE cart_id = ? AND product_id = ?
        `;

        const insertSql = `
        INSERT INTO cart_products (cart_id, product_id, quantity) VALUES (?, ?, ?)
        `;

        const updateSql = `
        UPDATE cart_products SET quantity = quantity + ? WHERE cart_id = ? AND product_id = ?
        `;
        let completed = 0;
        let errors = [];
        for (const item of products){
            

            if(!item.product_id){
                return done();
            }
            const qty = Number(item.quantity);
            if (!qty || qty <= 0){
                return done();
            }
            db.get(checkSql, [cart_id, item.product_id], (err,row) => {
                if(err){
                    errors.push(err.message);
                    return done();
                }
            
            if(row){
                db.run(updateSql, [qty, cart_id, item.product_id], (err) =>{
                    if(err) errors.push(err.message);
                    done();
                });
            }else{
                db.run(insertSql,[cart_id,item.product_id, qty], (err) => {
                    if (err) errors.push(err.message);
                    done();
                });
            }
        })
        }
        function done(){
            completed++;
            if(completed === products.length){
            if (errors.length > 0){
            return reply.status(500).send({
                message: "Some products are failed",
                errors
            });
        }
            
            reply.status(201).send({
            message: "Products added to cart",
            cart_id,
            user_id,
            
        });
        }
    }
        
    }
 });

//read from cart

fastify.get('/', async(request, reply) => {
    db.all('SELECT * FROM cart', [], (err, rows) => {
        if (err) return reply.status(500).send({error: err.message});
        reply.send(rows);
    });
});

fastify.get('/user/:user_id', (request, reply) => {
    const {user_id} = request.params;
    const sql = `
        SELECT 
        p.product_id, p.product_name, p.product_price, cp.quantity
        FROM cart c
        JOIN cart_products cp ON c.cart_id = cp.cart_id
        JOIN product p ON p.product_id = cp.product_id
        WHERE c.user_id = ?
    `;
    db.all(sql, [user_id], (err, rows) => {
        if (err) return reply.status(500).send({error: err.message});
        reply.send(rows);
    });
});
// //read from specific cart
// fastify.get('/:cart_id', (request, reply) => {
//     const {cart_id} = request.params;
//     db.get('SELECT * FROM cart WHERE cart_id =?', [cart_id], (err, row) =>{
//         if(err){
//             reply.status(500).send({error: err.message});
//             return;  
//         }
//         if(!row) {
//             reply.status(400).send({message: "Cart not found"});
//             return;
//         }
//         reply.send(row);
//         console.log("Requested Cart Details", row);
//     });
// });

//get completet cart info with product detail
fastify.get('/:cart_id', (request, reply) => {
    const { cart_id } = request.params;

    const cartSQL = `
        SELECT * FROM cart WHERE cart_id = ?
    `;

    const productsSQL = `
        SELECT cp.product_id, p.product_name, cp.quantity
        FROM cart_products cp
        JOIN product p ON cp.product_id = p.product_id
        WHERE cp.cart_id = ?
    `;

    // Step 1 — Get cart details (cart_id + user_id)
    db.get(cartSQL, [cart_id], (err, cartRow) => {
        if (err) return reply.status(500).send({ error: err.message });
        if (!cartRow) return reply.status(404).send({ message: "Cart not found" });

        // Step 2 — Get products
        db.all(productsSQL, [cart_id], (err, productRows) => {
            if (err) return reply.status(500).send({ error: err.message });

            reply.send({
                cart_id: cartRow.cart_id,
                user_id: cartRow.user_id,
                products: productRows
            });
        });
    });
});


 


fastify.delete('/:cart_id', (request, reply) => {
    const { cart_id } = request.params;
    const deleteProductsSQL = 'DELETE FROM cart_products WHERE cart_id = ?';

    db.run(deleteProductsSQL, [cart_id], function (err) {
        if (err) return reply.status(500).send({ error: err.message });
        const deleteCartSQL = 'DELETE FROM cart WHERE cart_id = ?';

        db.run(deleteCartSQL, [cart_id], function (err) {
            if (err) return reply.status(500).send({ error: err.message });

            if (this.changes === 0) {
                return reply.status(404).send({ message: "Cart not found" });
            }

            reply.send({
                message: "Cart and all its products deleted successfully",
                cart_id
            });
        });
    });
});



// //update specific product details
// fastify.put('/:product_id', (request, reply) => {
//     const {product_id} = request.params;
//     const {product_name, product_details, product_price} = request.body;
//     db.run('UPDATE product SET product_name =?, product_details =? WHERE product_id=? ', [product_name, product_description, product_price], function(err){
//         if(err){
//             return reply.status(500).send({error: err.message});
//         }
//         if(this.changes === 0){
//             return reply.status(404).send({message: "Product not found"});
//         }
//         reply.status({product_id, product_details, product_name, product_price});
//     });
// });






}


export default cartRoutes;