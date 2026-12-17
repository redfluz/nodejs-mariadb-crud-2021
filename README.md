# Node.js + Express + MariaDB CRUD API

A small CRUD API for a `person` table, built with **Node.js**, **Express** and **MariaDB** (MySQL-compatible). Requests are sent as `application/x-www-form-urlencoded` with a `mode` field.

## Features

- Create, read, update and delete `person` records through a single `POST /` endpoint
- Connection pool with per-request checkout/release
- Transactions with `commit` / `rollback`
- Configuration through environment variables (`.env`)
- Ready-to-run requests in [`api.http`](./api.http)

## Requirements

- Node.js 20.12 or newer (uses the built-in `process.loadEnvFile()`)
- A running MariaDB / MySQL server

## Database setup

```sql
CREATE DATABASE IF NOT EXISTS youtuber;

USE youtuber;

CREATE TABLE `person` (
    `personId` int(11) NOT NULL AUTO_INCREMENT,
    `name` varchar(150) NOT NULL,
    `age` int(11) NOT NULL,
    PRIMARY KEY (`personId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

> **Important:** `personId` must be `AUTO_INCREMENT`, because inserts do not provide an id. If it is not, MariaDB returns an error like `Field 'personId' doesn't have a default value`.
>
> To fix an existing table:
>
> ```sql
> ALTER TABLE `person`
>     MODIFY `personId` int(11) NOT NULL AUTO_INCREMENT;
> ```

## Configuration

Copy the example file and adjust the values:

```bash
cp .env.example .env
```

| Variable      | Default     | Description              |
| ------------- | ----------- | ------------------------ |
| `DB_HOST`     | `localhost` | MariaDB host             |
| `DB_USER`     | `youtuber`  | MariaDB user             |
| `DB_PASSWORD` | –           | MariaDB password         |
| `DB_NAME`     | `youtuber`  | Database name            |
| `PORT`        | `3000`      | HTTP port                |

`.env` is ignored by git; only `.env.example` is committed.

## Install & run

```bash
npm install
npm start
# or, with auto-reload:
npm run dev
```

The API then listens on <http://localhost:3000> (or the configured `PORT`).

## API

`POST /` accepts a form body with a `mode` field:

| `mode`   | Extra fields             | Action                     |
| -------- | ------------------------ | -------------------------- |
| `create` | `name`, `age`            | Insert a new person        |
| `read`   | –                        | Return all persons as JSON |
| `update` | `personId`, `name`, `age` | Update a person           |
| `delete` | `personId`              | Delete a person            |

Example with `curl`:

```bash
curl -X POST http://localhost:3000/ \
  -d "mode=create&name=Ada&age=36"
```

Responses are JSON:

```json
{ "status": true, "message": "record inserted", "insertId": 4 }
{ "status": true, "data": [{ "personId": 4, "name": "Ada", "age": 36 }] }
{ "status": true, "message": "record updated" }
{ "status": true, "message": "record deleted" }
{ "status": false, "message": "error details" }
```

## Testing

Make sure the API is running first (`npm start`), then open [`api.http`](./api.http) and send the requests one by one. Suggested order: `read` → `create` → `update` (use the returned id) → `delete` → `read`.

Supported runners:

- VS Code extension **HTTP Test** (`iyulab.http-test`) – can run the whole file at once
- VS Code extension **REST Client** (`humao.rest-client`)
- JetBrains HTTP client (IntelliJ / WebStorm)
- `curl` (see above) or Postman

## Project structure

```
.
├── api.http        # sample requests for manual testing
├── index.js        # Express app, routes, pool and CRUD handlers
├── package.json
├── .env.example    # configuration template
└── README.md
```

## Notes

- Each request checks out a connection from the pool and releases it when done.
- Failed queries are rolled back and returned as `{ "status": false, "message": ... }`.
- `update` and `delete` with an unknown `personId` report success with no rows changed.

## Credits

Based on the 2021 tutorial by **redfluz**: [NodeJS Crud in 2021](https://youtu.be/2WDQNMrcofM)

[![IMAGE ALT TEXT](http://img.youtube.com/vi/2WDQNMrcofM/0.jpg)](http://www.youtube.com/watch?v=2WDQNMrcofM "NodeJS  Crud in 2021")
