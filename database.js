import sqlite3 from "sqlite3";

const db = new sqlite3.Database("ecom.db", (err) => {
  if (err) {
    console.log("Error occurred: " + err.message);
  } else {
    console.log("Database connected");
  }
});

db.serialize(() => {
  // PRODUCT TABLE
  db.run(`
    CREATE TABLE IF NOT EXISTS product (
      product_id INTEGER PRIMARY KEY,
      product_name TEXT,
      product_description TEXT,
      product_price INTEGER
    );
  `);

  // USER TABLe
  // 
  
  db.run(`
    CREATE TABLE IF NOT EXISTS user (
      user_id INTEGER PRIMARY KEY,
      user_name TEXT,
      user_address TEXT,
      user_contact INTEGER
    );
  `);

  //CART TABLE
  db.run(`
    CREATE TABLE IF NOT EXISTS cart (
    cart_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE,
    FOREIGN KEY (user_id) REFERENCES user(user_id)
    );
    `, (err) => {
      if(err){
        console.log("failed to create cart table",err.message);
      } else{
        console.log("cart table created successfully");
      }
    })

  // ORDERS TABLE
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      order_id INTEGER PRIMARY KEY,
      user_id INTEGER,
      product_id INTEGER,
      FOREIGN KEY (user_id) REFERENCES user(user_id),
      FOREIGN KEY (product_id) REFERENCES product(product_id)
    );
  `);
  
// CART PRODUCT TABLE
  // db.run(`
  //   CREATE TABLE IF NOT EXISTS cart_products(
  //     cart_products_id INTEGER PRIMARY KEY,
  //     cart_id INTEGER,
  //     product_id INTEGER,
  //     FOREIGN KEY (cart_id) REFERENCES cart(cart_id),                                                                                                                                                               
  //     FOREIGN KEY (product_id) REFERENCES product(product_id)                                                                                                                                                               
  //   );
  //   `);

  

// RECREATE cart_products table
db.run(`
  CREATE TABLE IF NOT EXISTS cart_products(
    cart_products_id INTEGER PRIMARY KEY,
    cart_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    FOREIGN KEY (cart_id) REFERENCES cart(cart_id),
    FOREIGN KEY (product_id) REFERENCES product(product_id)
  );
`, (err) => {
  if (err) {
    console.log("Failed to create cart_products table:", err.message);
  } else {
    console.log("cart_products table created successfully");
  }
});



  // INSERT PRODUCT DATA
  // const insertQuery = `
  //   INSERT INTO product (product_id,product_name, product_description, product_price)
  //   VALUES (2,'Study Table', '10 feet wooden table', 2000);
  // `;

  const selectQuery = `
  SELECT * FROM user;
  `

  // const deleteQuery = `
  // DELETE FROM product WHERE product_name = "Computer";
  // `

  // db.run(insertQuery, (err) => {
  //   if (err) {
  //     console.log("Insertion failed:", err.message);
  //   } else {
  //     console.log("Insertion successful");
  //   }
  // });

  // db.run(deleteQuery, (err) => {
  //   if(err) {
  //     console.log("Deletion failed");
  //   } else{
  //     console.log("Successfully deleted");
  //   }
  // })

  db.all(selectQuery, (err,data) => {
    if(err) {
      console.log("Error in displaying User info");        
    } else {
      console.log("user Details",data);
    }
  })

  

  // DISPLAY TABLE NAMES
  db.all(`SELECT name FROM sqlite_master WHERE type='table';`, (err, rows) => {
    if (err) {
      console.log(err.message);
    } else {
      console.log("Tables:", rows);
    }
  });
});

export default db;





//  // const updateQuery = `UPDATE Product SET product_name = "Uno" WHERE id = 1;`;


//   //const selectQuery = `SELECT * FROM Product_Details;`;

// const insertQuery = `
//   INSERT INTO product (product_name, product_description, product_price)
//   VALUES ('Computer', 'Lenovo Computer', 100000);
// `;

//   db.run(insertQuery, (err) => {
//     if (err) return console.log("insertion failed:", err.message);
//     console.log("insertion successful");

//     // db.run(updateQuery, (err) => {
//     //   if (err) return console.log("update failed:", err.message);
//     //   console.log("update successful");

//   db.run(`DROP TABLE IF EXISTS cart_products;`, (err) => {
//   if (err) {
//     console.log("Failed to drop cart_products:", err.message);
//   } else {
//     console.log("cart_products table dropped successfully");
//   }
// });
     
    
//       // db.all(selectQuery, (err, data) => {
//       //   if (err) return console.log(err.message);
//       //   console.log("Product Data:", data);
//       // });
    
//   });

//   db.all(`SELECT name FROM sqlite_master WHERE type='table';`, (err, rows) => {
//     if (err) return console.log(err.message);
//     console.log("Tables:", rows);
//   });


