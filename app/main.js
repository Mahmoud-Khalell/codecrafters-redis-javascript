const net = require("net");
const parserModule = require("./parser.js");
const parser = parserModule.parser || parserModule.default;
const Converter = parserModule.Converter || parserModule.default;

const Myparser = new parser();
const MyConverter = new Converter();

const server = net.createServer((connection) => {
    console.log("Client connected");

    connection.on("data", (chunk) => {
        const [parsedData, _] = Myparser.push(chunk.toString());
        if (parsedData) {
            console.log("Parsed:", parsedData);

            // Example: echo the second element if it exists
            let response = MyConverter._convertBulkString(parsedData);
            connection.write(response);
        }
    });

    connection.on("end", () => {
        console.log("Client disconnected");
    });
});

server.listen(6379, "127.0.0.1", () => {
    console.log("Server listening on port 6379");
});
