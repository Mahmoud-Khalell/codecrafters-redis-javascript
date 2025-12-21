const Converter=require("./converter.js");
let MyConverter=new Converter();

class StreamStore{
    constructor()
    {
        this.store=new Map();
        this.SequenceNumber=new Map();
        this.SequenceItem=new Map();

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
            this.store.set(key,[]);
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
        
            let arr=this.store.get(key);
            arr.push([curT,curS]);
            this.SequenceItem.set(`${curT}-${curS}`,[]);
            let stream=this.SequenceItem.get(`${curT}-${curS}`);

            this.SequenceNumber.set(key,[curT,curS]);

            for(let i=0;i<fieldValues.length;i+=2)
            {
                let field=fieldValues[i];
                let value=fieldValues[i+1];
                stream.push(field);
                stream.push(value);
                
            }

            // bulk string
            id=`${curT}-${curS}`;
            return `$${id.length}\r\n${id}\r\n`;
        


    }
    GetRange(key,startID,endID)
    {
        if(this.store.has(key)===false || this.store.get(key).length===0)
            return [];

        let arr=this.store.get(key);
        let Start=this.GetStart(startID);
        let End=this.GetEnd(endID);
        let len=arr.length;
        let l=0,r=len-1;
        let Lans=0,Rans=len-1;
        while(l<=r){
            let mid=Math.floor((l+r)/2);
            if(Start<=arr[mid])
                Lans=mid,r=mid-1;
            else 
                l=mid+1;
        }
        l=0,r=len-1;
        while(l<=r){
            let mid=Math.floor((l+r)/2);
            if(End>=arr[mid])
                Rans=mid,l=mid+1;
            else 
                r=mid-1;
        }
        let ans=[];
        for(let i=Lans;i<=Rans;i++){
            let localKey=`${arr[i][0]}-${arr[i][1]}`;
            let stream=this.SequenceItem.get(localKey);
            ans.push([localKey,stream]);
        }
        return ans;




    }
    XREAD([_,dd,...keysAndIds]){
        let len=keysAndIds.length;
        let keys=keysAndIds.slice(0,len/2);
        let ids=keysAndIds.slice(len/2,len);

        let res=[];
        for(let i=0;i<keys.length;i++){
            let key=keys[i];
            let id=ids[i];
            id=this.GetStart(id);
            
            id=`${id[0]}-${id[1]+1}`;
            let localRes=this.GetRange(key,id,"+");
            res.push([key,localRes]);

        }
        return res;

    }
    GetStart(id)
    {
        if(id==="-")
            return [0,1];
        let [a,b]=id.split("-");
        if(b===undefined)
            b=a==="0"?"1":"0";
        return [parseInt(a),parseInt(b)];

    }
    GetEnd(id)
    {
        if(id==="+")
            return [Number.POSITIVE_INFINITY,Number.POSITIVE_INFINITY];

        let [a,b]=id.split("-");
        if(b===undefined)
            return [parseInt(a),Number.POSITIVE_INFINITY];
        
        return [parseInt(a),parseInt(b)];
    }

}
module.exports=StreamStore;
