const EventEmmiter=require("events")
const Converter=require("./converter.js");
let MyConverter=new Converter();

class LStore extends EventEmmiter
{
    constructor()
    {
        super();
        this.keys=new Map();
        this.timeouts=new Map();

    }
    Exist(key){
        return this.keys.has(key);

    }
    Type(key){
        if(this.keys.has(key)===false)
            return "+none\r\n";
        let val=this.keys.get(key);
        if(Array.isArray(val))
            return "+list\r\n";
        let curTime=new Date().getTime();
        if(this.timeouts.has(key)===false)
            return "+string\r\n";
        let expireTime=this.timeouts.get(key);
        if(curTime>=expireTime)
            return "+none\r\n";
        return "+string\r\n";



    }
    Rpush([command,key,...values])
    {
        if(this.keys.has(key)===false)this.keys.set(key,[]);
        let list=this.keys.get(key);
        for(let val of values)
        {
            list.push(val);
        }
        let len=list.length;
        this.emit(key);

        return `:${len}\r\n`;
    }
    Lpush([command,key,...values])
    {
        if(this.keys.has(key)===false)this.keys.set(key,[]);
        let list=this.keys.get(key);
        for(let val of values)
        {
            list.unshift(val);
        }
        let len=list.length;
        this.emit(key);

        return `:${len}\r\n`;
    }
    Lrange([command,key,startStr,endStr])
    {
        startStr=parseInt(startStr);
        endStr=parseInt(endStr);
        endStr++;
            
        let empty_arr="*0\r\n";
        if(this.keys.has(key)===false)
            return empty_arr;
        let arr=this.keys.get(key);
        let len=arr.length;
        if(endStr===0)
            endStr=len;

        let arr2=arr.slice(startStr,endStr);
        return MyConverter._convertArray(arr2);
        
    }

     LLen(key)
    {
        if(this.keys.has(key)===false)
            return ":0\r\n";
        let arr=this.keys.get(key);
        let len=arr.length;
        return `:${len}\r\n`;

    }
    LPop([command,key,n]) {
                
        if(this.keys.has(key)===false)
        
            return "$-1\r\n";
        if(n===undefined)n=1;
        n=parseInt(n);
        
        let arr=this.keys.get(key);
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
    Subscripe(key,fun){
        this.on(key,fun);

    }



}
module.exports=LStore;
let a='1-*';
if(a.endsWith("*"))
    console.log("yes");
else
    console.log("no");
