const net = require("net");
import parser from "./parser.js";
import Converter from "./parser.js";

// You can use print statements as follows for debugging, they'll be visible when running tests.
console.log("Logs from your program will appear here!");
let Myparser=new parser();
let MyConverter=new Converter();
const server = net.createServer((connection) => {
    data=null;
    connection.on("data",(data)=>{
      data=Myparser.push(data.toString()).vals;
      
    })
    connection.write(MyConverter.convert(data[1]));

  // Handle connection
});


server.listen(6379, "127.0.0.1");