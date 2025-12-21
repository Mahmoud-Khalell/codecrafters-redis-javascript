
const net = require("net");
const parser = require("./parser");
const Converter = require("./converter");
const { time } = require("console");
const { start } = require("repl");
const ListStore=require("./ListStore.js");
let MyListStore=new ListStore();

// You can use print statements as follows for debugging, they'll be visible when running tests.
let mapForKey=new Map();
let mapForTimeout=new Map();

function SetReposatory([command,key,value,ex,t])
{
  if(ex===undefined)
  {
    mapForKey.set(key,value);
    mapForTimeout.delete(key);

  }
  else
  {
    ex=ex.toUpperCase();
    if(ex==="PX")
    {
      let timeout=parseInt(t);
      mapForKey.set(key,value);
      // Clear previous timeout if exists
      let now=new Date().getTime();
      now+=timeout;
      mapForTimeout.set(key,now);
      
    
    }
    else
    {
      
      let timeout=parseInt(t)*100;
      mapForKey.set(key,value);
      // Clear previous timeout if exists
      let now=new Date().getTime();
      now+=timeout;
      mapForTimeout.set(key,now);
      
    }
    
  }

}
function GetReposatory(key)
{
    if(mapForKey.has(key)===false)
      return "$-1\r\n";
    let val=mapForKey.get(key);
    console.log("Getting value for key",key,"value is",val);

    if(mapForTimeout.has(key)===false)
      return MyConverter._convertBulkString(val);

    let curTime=new Date().getTime();
    let expireTime=mapForTimeout.get(key);
    if(curTime>=expireTime)
      return "$-1\r\n";
      return MyConverter._convertBulkString(val);
    

}
let MyConverter=new Converter();


function ProcessQuery(key,connection,timeout){
  timeout=parseFloat(timeout)*1000;
  if(timeout===0)timeout=50000000;

  if(MyListStore.keys.has(key))
  {
      let arr=MyListStore.keys.get(key);
      if(arr != undefined && arr.length>0)
      {
          val=arr.shift();
          let resArr=[key,val];
          let res=MyConverter._convertArray(resArr);
          connection.write(res);
          return;
      }
  }
  let q1 =()=>{
    let arr =MyListStore.keys.get(key);
    if(arr && arr.length>0){
      let val=arr.shift();
      val=[key,val];

      val=MyConverter._convertArray(val);
      console.log("we will send ",val);
      connection.write(val);
      clearTimeout(id);
      MyListStore.off(key,q1);
      return;
    }

  }
  let q2=()=>
  {
      connection.write("*-1\r\n");
      MyListStore.off(key,q1);

  }
  MyListStore.on(key,q1);

  let id=setTimeout(q2,timeout );


}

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
            if(parsedData.length===1)
            {
              connection.write("+PONG\r\n");
            }

            // Get Implementation
            else if(parsedData[0]==="GET"){
              let key=parsedData[1];
              let val=mapForKey.get(key);
              console.log("Value for key",key,"is",val);
              console.log("val len is",val.length);

              connection.write(GetReposatory(key));
              

            }

            // Set Implementation
            else if(parsedData[0]==="SET"){
              SetReposatory(parsedData)

              connection.write("+OK\r\n");
            }

            //push Implementation
            else if(parsedData[0]==="RPUSH"){
              
              let res=MyListStore.Rpush(parsedData);
              connection.write(res);

            }
            // LRANGE Implementation
            else if(parsedData[0]==="LRANGE")
            {
              let res=MyListStore.Lrange(parsedData);
              connection.write(res); 

            }

            else if(parsedData[0]==="LPUSH"){
              let res=MyListStore.Lpush(parsedData);
              connection.write(res);


            }
            else if(parsedData[0]==="LLEN"){
              let res=MyListStore.LLen(parsedData[1]);
              connection.write(res);
            }
            else if(parsedData[0]==="LPOP"){
              let res=MyListStore.LPop(parsedData);
              connection.write(res);
            }


            else if(parsedData[0]==="BLPOP"){
              let key=parsedData[1];
              let t=parsedData[2];
              ProcessQuery(key,connection,t);
              
              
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