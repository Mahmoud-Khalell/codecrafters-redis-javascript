const Converter=require('./converter');
const _converter=new Converter();
class Channel  {
    constructor(name){
        
        this.name=name;
        this.subscriber=[];
    }
    subscribe(con){
        this.subscriber.push(con);
    }
    unsubscribe(con)
    {
        if(!this.subscriber.includes(con))
        this.subscriber.delete(con);
    }
    
    publish(message){
        this.subscriber.forEach((con)=>{
            let fm=['message',this.name,message];
            fm=_converter._convertArray(fm);
            con.write(message);
        })
        
    }
    getLen(){
        return this.subscriber.length;
    }

}

module.exports=Channel;
let a=[1];
