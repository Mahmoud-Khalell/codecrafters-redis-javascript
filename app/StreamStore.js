const Converter=require("./converter.js");
const EventEmmiter=require("events");
let MyConverter=new Converter();

class StreamStore extends EventEmmiter{
    constructor()
    {
        super();
        this.store=new Map();
        this.SequenceNumber=new Map();
        this.SequenceItem=new Map();

    }
    Exist(key){
        return this.store.has(key);
    }
    XADD([_,key,id,...fieldValues])
    {
        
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
            let ans= `$${id.length}\r\n${id}\r\n`;
            this.emit(key);
            return ans;

        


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
    asyncXREAD(con,t,key,id){
        t=parseInt(t);
        if(t===0)
            t=1000000000;

        if(id=="$")
        {
            id=this.Last(key);
            id=`${id[0]}-${id[1]}`;

        }
        console.log("XREAD WAIT called for key",key,"id",id,"timeout",t);
        let l=this.Last(key);
        let id2=this.GetStart(id);
        if(l>id2){
            let ans= this.XREAD([null,null,key,id]);
            ans=MyConverter._convertArray(ans);
            con.write(ans);
            return;
        }
        let success=()=>{
            let localL=this.Last(key);
            if(localL>id2){
                let ans= this.XREAD([null,null,key,id]);
                ans=MyConverter._convertArray(ans);
                con.write(ans);
                this.off(key,success);
                clearTimeout(timeId);
            }
        }
        let Failed=()=>{
            this.off(key,success);
            con.write("*-1\r\n");

        }
        let timeId=setTimeout(success, t);
        this.on(key,success);

        

    }
    First(key){
        if(this.store.has(key)===false || this.store.get(key).length===0)
            return [0,0];
        let arr=this.store.get(key);
        return [arr[0][0],arr[0][1]];

    }
    Last(key){
        if(this.store.has(key)===false || this.store.get(key).length===0)
            return [0,0];
        let arr=this.store.get(key);
        return [arr[arr.length-1][0],arr[arr.length-1][1]];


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
