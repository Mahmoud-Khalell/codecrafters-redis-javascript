
const net = require("net");
const Executer=require("./Executer.js");
const parser=require("./parser.js");
const ChannelStore=require('./channelStore.js');
const _globChannel=new ChannelStore();
let executerMap=new Map();

const server = net.createServer((connection) => {
    data=null;
    let Myparser=new parser();

    connection.on("data",(data)=>{
      let [parsedData,_]=Myparser.push(data.toString());
      if(parsedData!=null)
      {
        console.log("Received Data:",parsedData);

          //Ping Pong Implementation
        if(executerMap.has(connection)===false)
          executerMap.set(connection,new Executer(connection,_globChannel));
        let executer=executerMap.get(connection);
        executer.add(parsedData);
        
        
        Myparser=new parser();

      }
      
    })

  // Handle connection
});

server.listen(6379, "127.0.0.1");