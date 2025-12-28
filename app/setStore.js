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
        rmap.set(key2,rank);
        if(exist)curList.remove([rank,key2]);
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
}
module.exports=SetStore;