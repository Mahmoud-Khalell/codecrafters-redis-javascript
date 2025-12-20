
const net = require("net");
const parser = require("./parser");
const Converter = require("./converter");

// You can use print statements as follows for debugging, they'll be visible when running tests.
let mymap=new Map();

console.log("Logs from your program will appear here!");
let Myparser=new parser();
let MyConverter=new Converter();
const server = net.createServer((connection) => {
    data=null;
    connection.on("data",(data)=>{
      let [parsedData,_]=Myparser.push(data.toString());
      if(parsedData!=null)
      {
        console.log("Received Data:",parsedData);

          //Ping Pong Implementation
            if(parsedData.length===1)
            {
              connection.write("+PONG\r\n");
            }

            // Get Implementation
            else if(parsedData[0]==="GET"){
              let key=parsedData[1];
              if(mymap.has(key)===false)
                connection.write("$-1\r\n");

            
              else{
                let value=mymap.get(key);
                let convertedValue=MyConverter._convertBulkString(value);
                connection.write(convertedValue);
              }

            }

            // Set Implementation
            else if(parsedData[0]==="SET"){
              let key=parsedData[1];
              let value=parsedData[2];
              mymap.set(key,value);
              connection.write("+OK\r\n");
            }

        // ECHO Implementation
        else{
            parsedData=MyConverter._convertBulkString(parsedData[1]);
            connection.write(parsedData);
        }
        Myparser=new parser();

      }
      
    })

  // Handle connection
});

server.listen(6379, "127.0.0.1");