const Channel=require('./channel');
const Converter=require('./converter');
const _converter=new Converter();
class ChannelStore{
    
    constructor(){
        this.channelName=new Map();
        this.channels=[];
        this.userchannels=new Map();
        this.channelCount=0;

    }
    getChannel(name){
        if(!this.channelName.has(name))
        {
            this.channelName.set(name,this.channelCount);
            this.channels.push(new Channel(name));
            this.channelCount++;

        }
        let id=this.channelName.get(name);
        return this.channels[id];
    }
    subscribe(con,[command,channelName])
    {
        let ch=this.getChannel(channelName);
        ch.subscribe(con);
        this.userchannels.set(channelName,1);
        let cnt=this.userchannels.size;
        let fm=['subscribe',channelName,cnt];
        fm=_converter._convertArray(fm);
        console.log(fm);
        //con.write(fm);

        
    }
}
module.exports=ChannelStore;
