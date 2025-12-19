const net = require("net");
class parser{
    constructor(){
        this.buffer="";
    }
    push(chunk)
    {
        this.buffer+=chunk;
        
        let offset=0;
        return this._parseVal(0);

    }
    _parseVal(pos)
    {
        if(this.buffer.length<=pos)return [null,pos]
        if (this.buffer[pos]==='+') return this._parseSimpleString(pos);
        if (this.buffer[pos]===':') return this._parseInteger(pos);
        if (this.buffer[pos]==='*') return this._parseArray(pos);
        if (this.buffer[pos]==='$') return this._parseBulkString(pos);
        
    }
    _parseSimpleString(pos)
    {
        let end=this.buffer.indexOf("\r\n",pos);
        if(end==-1)return [null,pos];
        let val=this.buffer.slice(pos+1,end);
        val=val.to
        return [val,end+2];
    }
    _parseInteger(pos)
    {
        let end=this.buffer.indexOf("\r\n",pos);
        if(end==-1)return [null,pos];
        let val=parseInt(this.buffer.slice(pos+1,end));
        return [val,end+2];
    }
    _parseArray(pos)
    {
        let end=this.buffer.indexOf("\r\n",pos);
        if(end==-1)return [null,pos];
        let count=parseInt(this.buffer.slice(pos+1,end));
        let vals=[];
        let offset=end+2;
        for(let i=0;i<count;i++)
        {
            let [val,newOffset]=this._parseVal(offset);
            if(val==null)return [null,pos];
            vals.push(val);
            offset=newOffset;
        }
        return [vals,offset];

    }
    _parseBulkString(pos) 
    {
        let end=this.buffer.indexOf("\r\n",pos);
        if(end==-1)return [null,pos];
        let length=parseInt(this.buffer.slice(pos+1,end));
        if(length==-1)return [null,end+2];
        if(this.buffer.length<end+2+length+2)return [null,pos];
        let val=this.buffer.slice(end+2,end+2+length);
        return [val,end+2+length+2];
    }



}
class Converter{
    constructor(){}
    _convertVal(val)
    {
        if(typeof val==="string")
        {
            if(val.includes("\n") || val.includes("\r"))
                return this._convertBulkString(val);
            return this._convertSimpleString(val);
        }
        else if(typeof val==="number")
        {
            return this._convertInteger(val);
        }
        else if(Array.isArray(val))
            return this._convertArray(val);

    }
    _convertSimpleString(val)
    {
        return `+${val}\r\n`;
    }
    _convertBulkString(val)
    {
        return `$${val.length}\r\n${val}\r\n`;
    }
    _convertInteger(val)
    {
        return `:${val}\r\n`;
    }
    _convertArray(val)
    {
        let res=`*${val.length}\r\n`;
        for(let i=0;i<val.length;i++)
        {
            res+=this._convertVal(val[i]);
        }

        return res;
    }




}

// You can use print statements as follows for debugging, they'll be visible when running tests.
console.log("Logs from your program will appear here!");
let Myparser=new parser();
let MyConverter=new Converter();
const server = net.createServer((connection) => {
    data=null;
    connection.on("data",(data)=>{
      let [parsedData,_]=Myparser.push(data.toString());
      if(parsedData!=null)
      {
        if(parsedData.length===1)
          connection.write("+PONG\r\n");
        else{
            parsedData=MyConverter._convertBulkString(parsedData[1]);
            connection.write(parsedData);
        }
        Myparser.buffer="";

      }
      
    })

  // Handle connection
});


server.listen(6379, "127.0.0.1");