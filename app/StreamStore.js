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
        
            if(id==="0-0")
                return "-ERR The ID specified in XADD must be greater than 0-0\r\n";

        if(this.store.has(key)===false)
        {
            this.SequenceNumber.set(key,[0,0]);
            this.store.set(key,{});
        }

        let [curT,curS]=this.SequenceNumber.get(key);
        if(id==="*")
        {
            let t=new Date().getTime();
            if(t>curT)
            {
                curT=t;
                curS=0;
            }
            else curS++;
        }
        else {
            let [t,s]=id.split("-");

            if(s==="*")
            {
                t=parseInt(t);
                if(t>curT)
                {
                    curT=t;
                    curS=0;
                }
                else if(t==curT)
                    curS++;
                else
                    return "-ERR The ID specified in XADD is equal or smaller than the target stream top item\r\n";
            }
            else{
                t=parseInt(t);
                s=parseInt(s);

                if(t<curT || (t===curT && s<=curS)) 
                return "-ERR The ID specified in XADD is equal or smaller than the target stream top item\r\n";
                curS=s;
                curT=t;
            }
        }
        
            let stream=this.store.get(key);
            this.SequenceNumber.set(key,[curT,curS]);
            for(let i=0;i<fieldValues.length;i+=2)
            {
                let field=fieldValues[i];
                let value=fieldValues[i+1];
                stream[field]=value;
            }
            // bulk string
            id=`${curT}-${curS}`;
            return `$${id.length}\r\n${id}\r\n`;
        


    }

}
module.exports=StreamStore;
