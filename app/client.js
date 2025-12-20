const net = require("net");
let mycon=net.createConnection({port:6379,host:"127.0.0.1"});
mycon.on("data",(data)=>{
    console.log(data.toString());
    mycon.end();
}

mycon.write("+PING\r\n");
