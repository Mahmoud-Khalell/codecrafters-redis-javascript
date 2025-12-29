class Node{
    constructor(key,lvl){
        this.key=key;
        this.span=Array(lvl).fill(0);
        this.next=Array(lvl).fill(null);
        
    }
}
let cmp=(a,b)=>{
    if(a[0]==b[0]){
        if(a[1]<b[1])
            return -1;
        if(a[1]==b[1])
            return 0;
        return 1;
    }
    if(a[0]<b[0])
        return -1;
    return 1;
}
class skipList{
    constructor(maxLvl=20,p=.5)
    {
        this.lvl=1;
        this.p=p;
        this.maxLvl=maxLvl;
        this.head=new Node(null,maxLvl);
        this.size=0;
    }
    getlvl(){
        let lvl=1;
        while(Math.random()<this.p &&lvl<this.maxLvl)
            lvl++;
        return lvl;

    }
    insert(key){
        let rank=Array(this.maxLvl).fill(0);
        let prev=Array(this.maxLvl);
        let x=this.head;
        for(let i=this.maxLvl-1;i>=0;i--){
            if(i!=this.maxLvl-1)
                rank[i]+=rank[i+1];

            while(x.next[i] && cmp(x.next[i].key,key)===-1)
            {
                rank[i]+=x.span[i];
                x=x.next[i];
            }
            prev[i]=x;
        }

        let lvl=this.getlvl();
        if(lvl>this.lvl){
            for(let j=this.lvl;j<lvl;j++)
            {
                this.head.span[j]=this.size;
                prev[j]=this.head;
            }
            this.lvl=lvl;
        }

        const node=new Node(key,lvl);
        for(let i=0;i<lvl;i++){
            node.next[i]=prev[i].next[i];
            prev[i].next[i]=node;
            node.span[i]=prev[i].span[i]-(rank[0]-rank[i]);
            prev[i].span[i]=rank[0]-rank[i]+1;

        }
        for(let i=lvl;i<this.lvl;i++){
            prev[i].span[i]++;
        }
        this.size++;

    }

    getByOrder(order){
        if(this.size<order)
            return undefined;

        let cur=this.head;
        let sum=0;
        for(let i=this.lvl-1;i>=0;i--){
            while(cur.next[i] && cur.span[i]+sum<=order){
                sum+=cur.span[i];
                cur=cur.next[i]; 
            }

        }
        return cur;
    }

    orderOfKey(key){
        let x=this.head;
        let sum=0;
        for(let i =this.lvl-1;i>=0;i--){
            while(x.next[i] && cmp(x.next[i].key,key)===-1){
                sum+=x.span[i];
                x=x.next[i];
            }
        }
        return sum;
    }
    remove(key){
        let prev=Array(this.lvl);
        let x=this.head;
        for(let i=this.lvl-1;i>=0;i--)
        {
            while(x.next[i] && cmp(x.next[i].key,key)===-1){
                x=x.next[i];
            }
            prev[i]=x;
        }
        if(!x.next[0]||x.next[0].key[0]!=key[0] || x.next[0].key[1]!=key[1] )
            return false;

        x=x.next[0];
        for(let i=this.lvl-1;i>=0;i--)
        {
            if(prev[i].next[i] ==x ){
                prev[i].next[i]=x.next[i];
                prev[i].span[i]+=x.span[i]-1;
            }
            else
                prev[i].span[i]--;
                
        }
        
        this.size--;
        return true;
    }
}
module.exports=skipList;