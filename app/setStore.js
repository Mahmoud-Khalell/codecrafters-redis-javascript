const skipList = require('./skipList');
const RankMap=new Map();
const listMap=new Map();
class SetStore{
    constructor(){
        this.Rank=new Map();
        this.list=new Map();
    }
    zadd([_,key,rank,key2]){
        if(!this.Rank.has(key)){
            this.Rank.set(key,new Map());
            this.list.set(key,new skipList());
        }
        rank=parseFloat(rank);
        let rmap=this.Rank.get(key);
        let curList=this.list.get(key);
        let exist=rmap.has(key2);
        let old=rmap.get(key2);
        rmap.set(key2,rank);

        if(exist)curList.remove([old,key2]);
        curList.insert([rank,key2]);

        return exist;
        
    }
    zrank([_,key,key2]){
        if(!this.Rank.has(key))
            return -1;
        
        let rmap=this.Rank.get(key);
        let curList=this.list.get(key);
        if(!rmap.has(key2))
            return -1;
        let rank=rmap.get(key2);
        return curList.orderOfKey([rank,key2]);
    }
    zrange([_,key,start,end]){
        if(!this.Rank.has(key))
            return [];

        start=parseInt(start);
        end=parseInt(end);
        let rmap=this.Rank.get(key);
        let curList=this.list.get(key);
        let len=curList.size;
        if(start<0)
        {
            if(Math.abs(start)>=len)
                start=0;
            else 
                start+=len;
        }
        if(end<0)
        {
            if(Math.abs(end)>=len)
                end=0;
            else 
                end+=len;


        }
        if(end>=len)
            end=len-1;
        start++;
        end++;
        console.log(`query param are {${start},${end}}`);
        let cur=curList.getByOrder(start);
        let ans=[];
        for(let i =start;i<=end;i++){
            ans.push(cur.key[1]);
            cur=cur.next[0];
        }
        return ans
    }
    print(key){
        let curList=this.list.get(key);
        let temp=curList.head;
        while(true)
        {
            console.log(temp.key);
            if(!temp.next[0])
                break;
            temp=temp.next[0];
        }

    }
    zscore([_,key,key2]){
        if(!this.Rank.has(key))
            return null;
        let rmap=this.Rank.get(key);
        if(!rmap.has(key2))
            return null;
        let ans=rmap.get(key2);
        return ""+ans;

    }
    zrem([_,key,key2]){
        if(!this.Rank.has(key))
            return 0;
        let rmap=this.Rank.get(key);
        let curList=this.list.get(key);
        if(!rmap.has(key2))
            return 0;
        let score=rmap.get(key2);
        curList.remove([score,key2]);
        rmap.delete(key2);
        return 1;
        

    }

    zcard([_,key]){
        if(!this.Rank.has(key))
            return 0;
        let rmap=this.list.get(key);
        return rmap.size;
        

    }
    
}
module.exports=SetStore;
a= new SetStore();
a.zadd([a,'ahmed',82,'a']);
a.zadd([a,'ahmed',7,'g']);
a.zadd([a,'ahmed',66,'p']);
a.zadd([a,'ahmed',82,'b']);
a.print('ahmed');