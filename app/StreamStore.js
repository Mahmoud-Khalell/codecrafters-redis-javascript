class StreamStore{
    constructor()
    {
        this.store=new Map();
    }
    Exist(key){
        return this.store.has(key);
    }
    XADD([_,key,id,...fieldValues]){
        if(this.store.has(key)===false)
            this.store.set(key,{});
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

}
module.exports=StreamStore;
