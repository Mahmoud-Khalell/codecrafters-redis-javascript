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
        if(!this.userchannels.has(con))
            this.userchannels.set(con,new Map());
        let curUserChannel=this.userchannels.get(con);

        if(curUserChannel.has(channelName)){
            cnt=curUserChannel.get(channelName);

        }
        else
        {
            let len=curUserChannel.size;
            len++;
            curUserChannel.set(channelName,len);
            cnt=len;
        }

        let fm=['subscribe',channelName,cnt];
        fm=_converter._convertArray(fm);
        console.log(fm);
        con.write(fm);

        
    }
    publish(con,[command,channelName,message]){
        let ch=this.getChannel(channelName);
        let len=ch.getLen();
        con.write(`:${len}\r\n`);
        ch.publish(message);
    }
    getConnectionNumber(con){
        if(!this.userchannels.has(con))
            return 0;
        return this.userchannels.get(con).size;
    }
    unsubscribe(con,[command,channelName]){
        if(!this.userchannels.has(con))
            return ["unsubscribe",channelName,0];
        let userCh=this.userchannels.get(con);
        let ch=this.getChannel(channelName);
        ch.unsubscribe(con);
        userCh.delete(channelName);
        let len=userCh.size;
        return ["unsubscribe",channelName,len];
        
    }
}
module.exports=ChannelStore;
