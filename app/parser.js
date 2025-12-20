 class parser{
    constructor(){
        this.buffer="";
    }
    push(chunk)
    {
        this.buffer+=chunk;
        
        let offset=0;
        return this._parseVal(0);

    }
    _parseVal(pos)
    {
        if(this.buffer.length<=pos)return [null,pos]
        if (this.buffer[pos]==='+') return this._parseSimpleString(pos);
        if (this.buffer[pos]===':') return this._parseInteger(pos);
        if (this.buffer[pos]==='*') return this._parseArray(pos);
        if (this.buffer[pos]==='$') return this._parseBulkString(pos);
        
    }
    _parseSimpleString(pos)
    {
        let end=this.buffer.indexOf("\r\n",pos);
        if(end==-1)return [null,pos];
        let val=this.buffer.slice(pos+1,end);
        
        return [val,end+2];
    }
    _parseInteger(pos)
    {
        let end=this.buffer.indexOf("\r\n",pos);
        if(end==-1)return [null,pos];
        let val=parseInt(this.buffer.slice(pos+1,end));
        return [val,end+2];
    }
    _parseArray(pos)
    {
        let end=this.buffer.indexOf("\r\n",pos);
        if(end==-1)return [null,pos];
        let count=parseInt(this.buffer.slice(pos+1,end));
        let vals=[];
        let offset=end+2;
        for(let i=0;i<count;i++)
        {
            let [val,newOffset]=this._parseVal(offset);
            if(val==null)return [null,pos];
            vals.push(val);
            offset=newOffset;
        }
        return [vals,offset];

    }
    _parseBulkString(pos) 
    {
        let end=this.buffer.indexOf("\r\n",pos);
        if(end==-1)return [null,pos];
        let length=parseInt(this.buffer.slice(pos+1,end));
        if(length==-1)return [null,end+2];
        if(this.buffer.length<end+2+length+2)return [null,pos];
        let val=this.buffer.slice(end+2,end+2+length);
        return [val,end+2+length+2];
    }



}
module.exports=parser;

let arr=[1,2,3,4,5];
x=2;
let arr2=arr.slice(0,x);
arr=arr.slice(x);
console.log(arr2,arr);