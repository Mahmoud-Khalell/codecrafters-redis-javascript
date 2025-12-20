
const net = require("net");
const parser = require("./parser");
const Converter = require("./converter");
const { time } = require("console");
const { start } = require("repl");

// You can use print statements as follows for debugging, they'll be visible when running tests.
let mapForKey=new Map();
let mapForTimeout=new Map();
let mapForConsumers=new Map();
let ConsumerAnswerMap=new Map();

console.log("Logs from your program will appear here!");
let Myparser=new parser();
let MyConverter=new Converter();

function DelayedQuery(connection,id)
{
  if(ConsumerAnswerMap.has(id)===false)
  {
    ConsumerAnswerMap.set(id,[]);
    connection.write("$-1\r\n");
    return;
  }

  let val=ConsumerAnswerMap.get(id);
  val=MyConverter._convertArray(val);
  connection.write(val);

}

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
function RPush(query)
{
  let key=query[1];
  if(mapForKey.has(key)===false)
  {
    let arr=[];
    mapForKey.set(key,arr);
  }
  let len=query.length;
  let arr=mapForKey.get(key);
  for(let i=2;i<len;i++)
    arr.push(query[i]);

   len=arr.length;
  return `:${len}\r\n`;

}

function LPush(query)
{
  let key=query[1];
  if(mapForKey.has(key)===false)
  {
    let arr=[];
    mapForKey.set(key,arr);
  }
  let len=query.length;
  let arr=mapForKey.get(key);
  for(let i=2;i<len;i++)
    arr.unshift(query[i]);

   len=arr.length;
  return `:${len}\r\n`;

}

function LRange([_,key,startStr,endStr])
{
  startStr=parseInt(startStr);
  endStr=parseInt(endStr);
  endStr++;
    
  let empty_arr="*0\r\n";
  if(mapForKey.has(key)===false)
    return empty_arr;
  let arr=mapForKey.get(key);
  let len=arr.length;
  if(endStr===0)
    endStr=len;

  let arr2=arr.slice(startStr,endStr);
  return MyConverter._convertArray(arr2);


}

function LLen(key)
{
  if(mapForKey.has(key)===false)
    return ":0\r\n";
  let arr=mapForKey.get(key);
  let len=arr.length;
  return `:${len}\r\n`;

}
function LPOP([_,key,n])
{
  if(n===undefined)
    n=1;
  if(mapForKey.has(key)===false)
    return "$-1\r\n";
  let arr=mapForKey.get(key);
  let len=arr.length;
  let resArr=[];
  if(n>len)n=len;
  for(let i=0;i<n;i++)
  {
    resArr.push(arr[0]);
    arr.shift();
  }
  if(n==1)
    return MyConverter._convertBulkString(resArr[0]);
  
  return MyConverter._convertArray(resArr);

}
function ProcessQuery(key)
{
  if(mapForConsumers.has(key)===false)
    return;
  let consumers=mapForConsumers.get(key);
  let arr=mapForKey.get(key);
  while(consumers.length>0 && arr.length>0)
  {
    let ConsumerId=consumers[0];
    consumers.shift();
    if(ConsumerAnswerMap.has(ConsumerId))
      continue;
    let val=arr.shift();
    ConsumerAnswerMap.set(ConsumerId,[key,val]);
  }
}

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