
const net = require("net");
const Executer=require("./Executer.js");
let executer=new Executer();

const server = net.createServer((connection) => {
    data=null;
    let Myparser=new parser();
    let MyConverter=new Converter(); 

    connection.on("data",(data)=>{
      let [parsedData,_]=Myparser.push(data.toString());
      if(parsedData!=null)
      {
        console.log("Received Data:",parsedData);

          //Ping Pong Implementation
        executer.add(parsedData,connection);
        
        Myparser=new parser();

      }
      
    })

  // Handle connection
});

server.listen(6379, "127.0.0.1");