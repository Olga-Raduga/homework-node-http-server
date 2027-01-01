const http = require('http');
const fs = require("fs");
const path = require("path");

const hostname = "127.0.0.1";
const port = Number(process.env.PORT) || 3003;

const usersFilePath = path.join(__dirname, "data", "users.json");

function sendText(response, statusCode, message) {
  response.statusCode = statusCode;
  response.setHeader("Content-Type", "text/plain");
  response.end(message);
}

function sendEmpty(response, statusCode) {
  response.statusCode = statusCode;
  response.setHeader("Content-Type", "text/plain");
  response.end();
}

const server = http.createServer((request, response) => {
    const url = new URL(request.url, `http://${hostname}`);
  const params = url.searchParams;
  const parameterNames = [...params.keys()];

  // Если никакие параметры не переданы, ответ — строка "Hello, World!", код ответа 200
  if (parameterNames.length === 0) {
    sendText(response, 200, "Hello, World!");
    return;
  }
  // Если передано больше одного параметра, возвращаем пустой ответ с кодом 500
  if (parameterNames.length !== 1) {
    sendEmpty(response, 500);
    return;
  }

  const parameterName = parameterNames[0];

  if (parameterName === "hello") {
    const name = params.get("hello");

    // Если параметр hello указан, но не передано <name>, ответ — строка "Enter a name", код ответа 400
    if (!name) {
      sendText(response, 400, "Enter a name");
      return;
    }

    // Ответом на запрос ?hello=<name> должна быть строка "Hello, <name>.", код ответа 200
    sendText(response, 200, `Hello ${name}`);
    return;
  }

  // Ответом на запрос ?users должен быть JSON с содержимым файла data/users.json, код ответа 200
  if (parameterName === "users") {
    fs.readFile(usersFilePath, "utf8", (error, users) => {
      if (error) {
        sendEmpty(response, 500);
        return;
      }

      response.statusCode = 200;
      response.setHeader("Content-Type", "application/json");
      response.end(users);
    });

    return;
  }

  // Если переданы какие-либо другие параметры, возвращаем пустой ответ с кодом 500
  sendEmpty(response, 500);
  });

server.listen(port, hostname, () => {
  console.log(`Server started at http://${hostname}:${port}`);
});
