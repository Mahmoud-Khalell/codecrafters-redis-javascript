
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
let MapOfSetTime=new Map();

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

function dquery(connection,key){

  let arg=query.Bind(key,connection);
  MyListStore.off(key,arg);
  MapOfSetTime.delete(connection);
  connection.write("*-1\r\n");
}


function query(key,connection)
{

  if(MyListStore.keys.has(key)===false)
    return;
  let list=MyListStore.keys.get(key);
  if(list.length===0)
    return;
  let val=list[0];
  list.shift();
  let resArr=[key,val];
  let res=MyConverter._convertArray(resArr);
  connection.write(res);
  let id=MapOfSetTime.get(connection);
  clearTimeout(id);
}

function ProcessQuery(key,connection,timeout){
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
  let Qr=query.bind(null,key,connection);
  MyListStore.on(key,Qr);
  let Qr2=dquery.bind(null,connection,key);
  timeout=parseInt(timeout);
  timeout*=1000;
  if(timeout===0)
    timeout=500000;
  let id=setTimeout(Qr2,timeout);
  MapOfSetTime.set(connection,id);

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
              
              let res=RPush(parsedData);
              connection.write(res);

            }
            // LRANGE Implementation
            else if(parsedData[0]==="LRANGE")
            {
              let res=LRange(parsedData);
              connection.write(res); 
              processQuery(parsedData[1]);
            }

            else if(parsedData[0]==="LPUSH"){
              let res=LPush(parsedData);
              connection.write(res);
              processQuery(parsedData[1]);

            }
            else if(parsedData[0]==="LLEN"){
              let res=LLen(parsedData[1]);
              connection.write(res);
            }
            else if(parsedData[0]==="LPOP"){
              let res=LPOP(parsedData);
              connection.write(res);
            }

            else if(parsedData[0]==="BLPOP"){
              let key=parsedData[1];
              let id=Math.random().toString(36).substring(2,15);
              let timeout=parseInt(parsedData[2]);
              if(timeout===0)
                timeout=2147483647; //max int value
              else
                timeout=timeout*1000;

              if(mapForConsumers.has(key)===false)
                mapForConsumers.set(key,[]);
              let consumers=mapForConsumers.get(key);
              consumers.push(id);
              setTimeout((connection,id)=>{
                DelayedQuery(connection,id);
              },timeout);

            }
            else if(parsedData[0]==="BLPOP"){
              let key=parsedData[1];
              let t=parsedData[2];
              processQuery(key,connection,t);
              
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