const { clear } = require("console");
const Converter=require("./converter")
const EventEmmiter=require("events");
let MyConverter=new Converter();
class StringStore extends EventEmmiter{
    constructor()
    {
        super();
        this.keys=new Map();
    }
    Set([command,key,value,ex,t])
    {

        if(ex===undefined)
        {
            t="1000000000000"; //A very large time
            ex="PX";

        }
        ex=ex.toUpperCase();
        if(ex==="PX")
            t=parseInt(t);
        else
            t=parseFloat(t)*1000;

        this.keys.set(key,value);
        this.emit(key);

        let OnUpdate=()=>{
            clearTimeout(id);
        }
        let OnTimeOut=()=>{
            this.keys.delete(key);
        }

        let id=setTimeout(OnTimeOut,t);
        this.on(key,OnUpdate);
        
            
        
    }

    IsValidNumber(val){
        return val.trim()!="" && Number.isFinite(Number(val));
    }

    INCR(key){
        if(this.Exists(key)===false)
        {
            this.keys.set(key,"0");
        }

        let val=this.keys.get(key);
        if(this.IsValidNumber(val)===false)
        return "-ERR value is not an integer or out of range\r\n" ;

        let ans=MyConverter._convertInteger(Number(val)+1);
        val=String(Number(val)+1);
        this.keys.set(key,val);
        console.log("ans is",ans);
        return ans;
        

    }
    Get(key){
            
        if(this.keys.has(key)===false)
        return "$-1\r\n";
        let val=this.keys.get(key);
        console.log("Getting value for key",key,"value is",val);

        return MyConverter._convertBulkString(val);

    }
    
    Exists(key)
    {
        return this.keys.has(key);

    }


}
module.exports=StringStore;