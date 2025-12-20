 class Converter{
    constructor(){}
    _convertVal(val)
    {
        if(typeof val==="string")
        {
            if(val.includes("\n") || val.includes("\r"))
                return this._convertBulkString(val);
            return this._convertSimpleString(val);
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