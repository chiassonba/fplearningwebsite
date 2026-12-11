'use strict';
self.onmessage=({data:{target:n}})=>{
 const composite=new Uint8Array(n+1);composite[0]=composite[1]=1;
 for(let p=2;p*p<=n;p++)if(!composite[p])for(let k=p*p;k<=n;k+=p)composite[k]=1;
 const pairs=n===4?[[2,2]]:[];
 for(let p=3;p<=n/2;p+=2)if(!composite[p]&&!composite[n-p])pairs.push([p,n-p]);
 self.postMessage({composite,pairs},[composite.buffer]);
};
