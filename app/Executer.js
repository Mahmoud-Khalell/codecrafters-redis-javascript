const EventEmitter=require('events')
const parser = require("./parser.js");
const Converter = require("./converter.js");
const { time } = require("console");
const { start } = require("repl");
const ListStore=require("./ListStore.js");
const StringStore=require("./StringStore.js");
const StreamStore=require("./StreamStore.js");
const SetStore= require('./setStore.js');
const mysetStore=new SetStore();
let stringStore=new StringStore();

let MyListStore=new ListStore();
let MyConverter=new Converter();
let streamStore=new StreamStore();
let allowedSubscribeMode=['SUBSCRIBE','UNSUBSCRIBE','PSUBSCRIBE','PUNSUBSCRIBE','PING','QUIT']

function ProcessQuery(key,connection,timeout)
{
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

class Executer {
    constructor(connection,glob){
      
        this.queue=[];
        this.status=true;
        this.subMode=false;
        this.connection=connection;
        this._channelStore=glob;
    }
    add(parsedData)
    {
      let con=this.connection;

        let command=parsedData[0];
        let len=this._channelStore.getConnectionNumber(con);
        if(len>0 &&!allowedSubscribeMode.includes(command)){
          let msg=`-ERR Can't execute '${command}': only (P|S)SUBSCRIBE / (P|S)UNSUBSCRIBE / PING / QUIT / RESET are allowed in this context\r\n`;
          console.log(msg);
          con.write(msg);
          return;
        }

        if(parsedData[0]==="EXEC"){
            if(this.status===true){
                con.write("-ERR EXEC without MULTI\r\n");
                return;
            }
            this.status=true;
            
            let len=this.queue.length;
            con.write(`*${len}\r\n`);
            
            this.exec();
            return;
        }
        if(parsedData[0]==="DISCARD"){
          if(this.status===true){
                con.write("-ERR DISCARD without MULTI\r\n");
                return;
            }
            this.status=true;
            this.queue=[];
            con.write("+OK\r\n");
            return;

        }
        
        this.queue.push(parsedData);
        if(this.status===true)
            this.exec();
        else
            con.write("+QUEUED\r\n");
        
    }
    exec()
    {
      let connection=this.connection;
        let arr=this.queue;
        while(arr.length>0){
            let parsedData=arr.shift();
            if(parsedData[0]==="MULTI"){
                this.status=false;
                connection.write("+OK\r\n");
                return;
            }
                if(parsedData[0]==="PING")
            {
              let len=this._channelStore.getConnectionNumber(connection);
              if(len>0)
              {
                let ans=["pong",""];
                ans=MyConverter._convertArray(ans);
                connection.write(ans);
              }
              else
              connection.write("+PONG\r\n");
            }
            else if(parsedData[0]==="SUBSCRIBE"){
              this._channelStore.subscribe(connection,parsedData);
            }
            else if(parsedData[0]==="PUBLISH"){
              this._channelStore.publish(connection,parsedData);
            }
            else if(parsedData[0]==="UNSUBSCRIBE"){
              let result=this._channelStore.unsubscribe(connection,parsedData);
              result=MyConverter._convertArray(result);
              connection.write(result);
            }

            else if(parsedData[0]==="ZADD"){
              let status=mysetStore.zadd(parsedData);
              if(status)
                connection.write(':0\r\n');
              else
                connection.write(':1\r\n');
            }
            else if(parsedData[0]==="ZRANK"){
              let ans=mysetStore.zrank(parsedData);
              if(ans===-1)
                connection.write("$-1\r\n");
              else
                connection.write(MyConverter._convertInteger(ans));
            }

            else if(parsedData[0]==="ZRANGE"){
              let ans=mysetStore.zrange(parsedData);
              connection.write(MyConverter._convertArray(ans));
            }

            else if(parsedData[0]==="ZSCORE")
            {
              let ans=mysetStore.zscore(parsedData);
              connection.write(MyConverter._convertBulkString(ans));
            }

            else if(parsedData[0]==="ZREM")
            {
              let ans=mysetStore.zrem(parsedData);
              connection.write(MyConverter._convertInteger(ans));
            }
            
            else if(parsedData[0]==="ZCARD")
            {
              let ans=mysetStore.zcard(parsedData);
              connection.write(MyConverter._convertInteger(ans));
            }
            
            
            // Get Implementation
            else if(parsedData[0]==="GET"){ 

              let key=parsedData[1];
              
              connection.write(stringStore.Get(key));
              

            }

            // Set Implementation
            else if(parsedData[0]==="SET"){
              
              stringStore.Set(parsedData);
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
            else if(parsedData[0]==="TYPE"){
              let key=parsedData[1];
              if(stringStore.Exists(key))
                connection.write("+string\r\n");
              else if(MyListStore.keys.has(key))
                connection.write("+list\r\n");
              else if(streamStore.Exist(key))
                connection.write("+stream\r\n");

              else
                connection.write("+none\r\n");

            }
            else if(parsedData[0]==="XADD"){
              let res=streamStore.XADD(parsedData);
              connection.write(res);
            }
            else if(parsedData[0]==="XRANGE"){
              let key=parsedData[1];
              let start=parsedData[2];
              let end=parsedData[3];
              let res=streamStore.GetRange(key,start,end);
              res=MyConverter._convertArray(res);
              connection.write(res);

            }
            else if(parsedData[0]==="XREAD" && parsedData[1]==="streams")
            {
              let res=streamStore.XREAD(parsedData);
              res=MyConverter._convertArray(res);
              connection.write(res);

            }
            else if(parsedData[0]==="XREAD" ){
              let t=parsedData[2];
              let key=parsedData[4];
              let id=parsedData[5];
              streamStore.asyncXREAD(connection,t,key,id);
            }
            else if(parsedData[0]==="INCR"){
              let key=parsedData[1];
              let res=stringStore.INCR(key);
              connection.write(res);
            }
        // ECHO Implementation
        else{
            parsedData=MyConverter._convertBulkString(parsedData[1]);
            connection.write(parsedData);
        }
        
        }
    }
}
module.exports=Executer;