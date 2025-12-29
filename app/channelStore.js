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
        
        let cnt;
        if(this.userchannels.has(channelName)){
            cnt=this.userchannels.get(channelName);

        }
        else
        {
            let len=this.userchannels.size;
            len++;
            this.userchannels.set(channelName,len);
            cnt=len;
        }

        let fm=['subscribe',channelName,cnt];
        fm=_converter._convertArray(fm);
        console.log(fm);
       // con.write(fm);

        
    }
}
module.exports=ChannelStore;
