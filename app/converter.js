 class Converter{
    constructor(){}
    _convertVal(val)
    {
        if(typeof val==="string")
        {
                return this._convertBulkString(val);
            
        }
        else if(typeof val==="number")
        {
            return this._convertInteger(val);
        }
        else if(Array.isArray(val))
            return this._convertArray(val);

    }
    _convertSimpleString(val)
    {
        return `+${val}\r\n`;
    }
    _convertBulkString(val)
    {
        if(val ===null)
            return "$-1\r\n";
        return `$${val.length}\r\n${val}\r\n`;
    }
    _convertInteger(val)
    {
        return `:${val}\r\n`;
    }
    _convertArray(val)
    {
        let res=`*${val.length}\r\n`;
        for(let i=0;i<val.length;i++)
        {
            res+=this._convertVal(val[i]);
        }

        return res;
    }




}
module.exports=Converter;