const skipList = require('./skipList');
const SkipList=require('./skipList');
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
            this.list=new skipList();
        }
        let rmap=this.Rank.get(key);
        let curList=this.list.get(key);
        let exist=rmap.has(key2);
        rmap.set(key2,rank);
        if(exist)curList.remove(rank);
        curList.insert(rank);
        return exist;
        
    }
}
module.exports=SetStore;