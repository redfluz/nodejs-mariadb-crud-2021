import express from 'express';
import mariadb from 'mariadb';

try {
  process.loadEnvFile();
} catch {
  // .env is optional; environment variables can also be set directly.
}

const port = process.env.PORT || 3000;

const pool = mariadb.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'youtuber',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'youtuber',
  connectionLimit: 5
});

const app = express();
app.use(express.urlencoded({ extended: true }));

const handlers = {
  create: createRecord,
  read: readRecord,
  update: updateRecord,
  delete: deleteRecord
};

app.post('/', async (request, response) => {
  const handler = handlers[request.body.mode];
  if (!handler) {
    return response.status(200).json({ "status": false, "message": "something wrong with routing " });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await handler(connection, request, response);
  } catch (err) {
    if (response.headersSent) {
      console.log(err.message);
    } else {
      response.status(200).json({ "status": false, "message": err.message });
    }
  } finally {
    if (connection) connection.release();
  }
});

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});

async function rollback(connection) {
  try {
    await connection.rollback();
  } catch (err) {
    console.log("Rollback failed : " + err.message);
  }
}

async function createRecord(connection, request, response) {
  try {
    await connection.beginTransaction();
    const result = await connection.query(
      "INSERT INTO person (name,age) VALUES (?,?) ",
      [request.body.name, request.body.age]
    );
    console.log("Affected Row : " + result.affectedRows);
    console.log("Insert id : " + result.insertId);
    await connection.commit();
    response.status(200).json({ "status": true, "message": "record inserted", "insertId": Number(result.insertId) });
  } catch (err) {
    console.log(err.message);
    await rollback(connection);
    response.status(200).json({ "status": false, "message": err.message });
  }
}

async function readRecord(connection, request, response) {
  try {
    const result = await connection.query("SELECT * FROM person ");
    response.status(200).json({ "status": true, "data": result });
  } catch (err) {
    response.status(200).json({ "status": false, "message": err.message });
  }
}

async function updateRecord(connection, request, response) {
  try {
    await connection.beginTransaction();
    const result = await connection.query(
      "UPDATE person SET name=? , age=? WHERE personId = ?  ",
      [request.body.name, request.body.age, request.body.personId]
    );
    console.log("Affected Row : " + result.affectedRows);
    await connection.commit();
    response.status(200).json({ "status": true, "message": "record updated" });
  } catch (err) {
    console.log(err.message);
    await rollback(connection);
    response.status(200).json({ "status": false, "message": err.message });
  }
}

async function deleteRecord(connection, request, response) {
  try {
    await connection.beginTransaction();
    const result = await connection.query(
      "DELETE FROM person WHERE personId = ? ",
      [request.body.personId]
    );
    console.log("Affected Row : " + result.affectedRows);
    await connection.commit();
    response.status(200).json({ "status": true, "message": "record deleted" });
  } catch (err) {
    console.log(err.message);
    await rollback(connection);
    response.status(200).json({ "status": false, "message": err.message });
  }
}
