const Converter=require("./converter")
let MyConverter=new Converter();
class StringStore{
    constructor()
    {
        this.keys=new Map();
        this.timeouts=new Map();
    }
    Set([command,key,value,ex,t])
    {

        if(ex===undefined)
        {
            this.keys.set(key,value);
            this.timeouts.delete(key);

        }
        else
        {
            ex=ex.toUpperCase();
            if(ex==="PX")
            {
            let timeout=parseInt(t);
            this.keys.set(key,value);
            // Clear previous timeout if exists
            let now=new Date().getTime();
            now+=timeout;
            this.timeouts.set(key,now);
            
            
            }
            else
            {
            
            let timeout=parseFloat(t)*1000;
            this.keys.set(key,value);
            // Clear previous timeout if exists
            let now=new Date().getTime();
            now+=timeout;
            this.timeouts.set(key,now);

            
            }
            
        }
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

        if(this.timeouts.has(key)===false)
        return MyConverter._convertBulkString(val);

        let curTime=new Date().getTime();
        let expireTime=this.timeouts.get(key);
        if(curTime>=expireTime)
        return "$-1\r\n";
        return MyConverter._convertBulkString(val);

    }
    
    Exists(key)
    {

        let curTime=new Date().getTime();
        let expireTime=this.timeouts.get(key);
        if(expireTime!=undefined && expireTime<=curTime)
        {
            this.keys.delete(key);
            this.timeouts.delete(key);
        }
        return this.keys.has(key);

    }


}
module.exports=StringStore;