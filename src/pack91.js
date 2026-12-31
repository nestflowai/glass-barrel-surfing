// Pictures, videos, songs and people travel inside the page as plain text, 13 bits in every two letters: about 8% smaller than the usual way.
const A=" !#$%'()*+,-./0123456789:;=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_`abcdefghijklmnopqrstuvwxyz{|}~";
let T=null;export const RAW=new Map();
export function bytes(s,n){if(!T){T=new Uint8Array(128);for(let i=0;i<91;i++)T[A.charCodeAt(i)]=i}const o=new Uint8Array(n);let b=0,k=0,j=0;for(let i=0;i<s.length;i+=2){b|=(T[s.charCodeAt(i)]+T[s.charCodeAt(i+1)]*91)<<k;k+=13;while(k>=8&&j<n){o[j++]=b&255;b>>>=8;k-=8}}return o}
export function link(s,n,type){const d=bytes(s,n),u=URL.createObjectURL(new Blob([d],{type}));RAW.set(u,d);return u}
export function pack(d){let b=0,k=0,s=[];const put=v=>s.push(A[v%91]+A[Math.floor(v/91)]);for(const x of d){b|=x<<k;k+=8;if(k>=13){put(b&8191);b>>>=13;k-=13}}if(k)put(b);return s.join('')}

export function pic(s,n){const d=bytes(s,n);let t='';for(let i=0;i<n;i+=8190)t+=btoa(String.fromCharCode.apply(null,d.subarray(i,i+8190)));return'data:image/webp;base64,'+t}
