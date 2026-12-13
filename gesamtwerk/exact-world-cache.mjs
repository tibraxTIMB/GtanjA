// Exact-coordinate cache for immutable world queries. No rounding or geometry simplification.
export function memoXZ(fn,limit=8192){
 const cache=new Map();let size=0;
 return (x,z)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z))return fn(x,z);
  let row=cache.get(x);if(row?.has(z))return row.get(z);
  const value=fn(x,z);
  if(size>=limit){cache.clear();size=0;row=null;}
  if(!row){row=new Map();cache.set(x,row);}
  row.set(z,value);size++;return value;
 };
}
