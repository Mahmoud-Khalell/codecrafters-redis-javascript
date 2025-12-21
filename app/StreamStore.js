class StreamStore{
    constructor()
    {
        this.store=new Map();
        this.SequenceNumber=new Map();
    }
    Exist(key){
        return this.store.has(key);
    }
    XADD([_,key,id,...fieldValues]){
        let[t,s]=id.split("-");
        t=parseInt(t);
        s=parseInt(s);
        
        if(this.store.has(key)===false)
        {
            if(id==="0-0")
                return "-ERR The ID specified in XADD must be greater than 0-0\r\n";
            let SID=this.SequenceNumber.get(key);
            SID=[-1,-1];
            this.store.set(key,{});
        }
        let [curT,curS]=this.SequenceNumber.get(key);
        if(t>curT ||(t===curT && s>curS)){
            let stream=this.store.get(key);
            stream["id"]=id;
            for(let i=0;i<fieldValues.length;i+=2)
            {
                let field=fieldValues[i];
                let value=fieldValues[i+1];
                stream[field]=value;
            }
            // bulk string
            return `$${id.length}\r\n${id}\r\n`;
        }
        return "-ERR The ID specified in XADD is equal or smaller than the target stream top item\r\n";
        

    }

}
module.exports=StreamStore;
