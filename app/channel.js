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
        let index=this.subscriber.indexOf(con);
        if(index!=-1)
            this.subscriber.splice(index,1);
    }
    
    publish(message){
        this.subscriber.forEach((con)=>{
            let fm=['message',this.name,message];
            fm=_converter._convertArray(fm);
            con.write(fm);
        })
        
    }
    getLen(){
        return this.subscriber.length;
    }

}

module.exports=Channel;
