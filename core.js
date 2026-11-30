/* Carbon Studio – independent implementation of observed PC file format. */
(function(root){
'use strict';
const hex=n=>'0x'+(n>>>0).toString(16).toUpperCase().padStart(8,'0');
const ascii=(b,o,n)=>String.fromCharCode(...b.subarray(o,o+n));
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
function carbonCRC(b,start,length){
 if(length<4||start<0||start+length>b.length)throw Error('Invalid CRC range');
 let r=~view(b).getUint32(start,false);
 for(let i=start+4;i<start+length;i++){
 let t=(r>>>24)<<24;for(let j=0;j<8;j++)t=(t<<1)^((t<0)?0x04c11db7:0);r=t^((r<<8)|b[i]);}
 return (~r)>>>0;
}
function zipCRC(b){let r=-1;for(const x of b){r^=x;for(let j=0;j<8;j++)r=(r>>>1)^((r&1)?0xedb88320:0);}return (~r)>>>0;}
const names={"65044046":"Chevrolet Chevelle SS","459783596":"Plymouth Road Runner","814288006":"Toyota MR2","826100022":"Lotus Elise","851565734":"Koenigsegg CCX","890471737":"Nissan 350Z","1096113131":"Porsche Cayman S","1119921642":"Ford GT","1517830293":"Chevrolet Cobalt SS","1543450544":"Lexus IS 300","1601041606":"Plymouth Hemi Cuda","1727083572":"Toyota Supra","1728462292":"Porsche Carrera GT","1746378961":"Chrysler 300C SRT8","1857999880":"Dodge Viper SRT10","1900542369":"Mercedes-Benz SL 65 AMG","2066531339":"Lamborghini Gallardo","2101449805":"Mitsubishi Lancer Evolution IX","2188881711":"Mercedes-Benz CLK 500","2257416053":"Dodge Charger R/T 1969","2383005747":"Mazda RX-7","2425636121":"Chevrolet Camaro SS","2443315892":"Lotus Europa S","2485894945":"Volkswagen Golf R32","2610167117":"Ford Mustang GT","2732002237":"Mitsubishi Eclipse GT","2744149874":"Dodge Challenger R/T 1971","2763398250":"Aston Martin DB9","2800646673":"Fiat Punto","2825858044":"Nissan 240SX","2856861126":"Pontiac GTO","2908026505":"Pagani Zonda","3015673110":"Mitsubishi Eclipse","3251468267":"Lamborghini Murcielago","3593684023":"Mazda RX-8","3637764513":"Vauxhall Monaro VXR","3685220761":"Nissan Skyline GT-R","3811236283":"Mercedes-Benz SLR McLaren","3839584179":"Lamborghini Murcielago LP640","3879636592":"Infiniti G35","3944245227":"Renault Clio V6","4167515348":"Alfa Romeo Brera"};
function parse(b){
 if(!(b instanceof Uint8Array)||b.length<128||b.length>8*1024*1024||ascii(b,0,4)!=='20CM')throw Error('Not a supported PC save (20CM).');
 const d=view(b),u=o=>d.getUint32(o,true);const a=u(8),z=u(12);
 if(u(4)!==b.length||a<4||z<4||28+a+z!==b.length)throw Error('Invalid PC container length.');
 const checks=[[16,28,a],[20,28+a,z],[24,0,24]].map(([offset,start,length],i)=>{const actual=u(offset),expected=carbonCRC(b,start,length);return {name:['Header data','File data','Header'][i],actual,expected,ok:actual===expected};});
 let candidates=[];for(let p=28;p+0x23fa4+4<=b.length;p+=4)if(u(p)===0x23fa4&&u(p+4)===0&&u(p+8)===0){let empty=0,live=0;for(let i=0;i<200;i++){const o=p+12+i*20;if(u(o)===0xffffffff&&u(o+4)===0&&u(o+8)===0)empty++;else if(b[o+16]===255||b[o+16]<75)live++;}if(empty+live===200&&empty>0)candidates.push(p);}
 if(candidates.length!==1)throw Error('Unsupported or ambiguous vehicle table. No data will be edited.');
 const base=candidates[0],cars=[];
 for(let i=0;i<200;i++){const o=base+12+i*20,id=u(o);if(id===0xffffffff)continue;const model=u(o+8),flag=b[o+12],custom=b[o+16],slot=b[o+17];const car={index:i,id,logo:u(o+4),model,name:names[model]||'Model '+hex(model),flag,custom,slot,offset:o};
 if(custom<75){const q=base+0xfac+custom*0x470;car.performance=['Tires','Brakes','Suspension','Transmission','Engine','Turbo / Supercharger','Nitrous'].map((name,k)=>({name,upgrade:u(q+4+k*8),slider:u(q+8+k*8)}));}
 if(flag===2&&slot<10){const q=base+0x15c7c+slot*0x34;car.garage={recordId:b[q],maxStrikes:b[q+2],strikes:b[q+3],heat:d.getFloat32(q+8,true)};}
 cars.push(car);}
 return {size:b.length,base,checks,cars,career:cars.filter(c=>c.flag===2),mycars:cars.filter(c=>c.flag===4),game:ascii(b,0x7c,4)};
}
async function importFile(b,filename){
 if(ascii(b,0,4)!=='PK\x03\x04')return {data:b,name:filename};
 const d=view(b),u16=o=>d.getUint16(o,true),u32=o=>d.getUint32(o,true);let e=-1;for(let p=b.length-22;p>=Math.max(0,b.length-65557);p--)if(u32(p)===0x06054b50&&p+22+u16(p+20)===b.length){e=p;break;}if(e<0||u16(e+4)||u16(e+6))throw Error('Unsupported ZIP archive.');
 const count=u16(e+10);let p=u32(e+16);if(count>1000||p>e||p+u32(e+12)>e)throw Error('Invalid ZIP directory.');let saves=[];
 for(let i=0;i<count;i++){if(p+46>e||u32(p)!==0x02014b50)throw Error('Invalid ZIP entry.');const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),compressed=u32(p+20),size=u32(p+24),n=u16(p+28),x=u16(p+30),c=u16(p+32),local=u32(p+42);const end=p+46+n+x+c;if(end>e)throw Error('Invalid ZIP entry length.');const path=new TextDecoder().decode(b.subarray(p+46,p+46+n));p=end;if(path.endsWith('/')||size<128||size>8*1024*1024||flags&1||!([0,8].includes(method))||local+30>b.length||u32(local)!==0x04034b50)continue;const start=local+30+u16(local+26)+u16(local+28);if(start+compressed>e)throw Error('Invalid ZIP data.');let data=b.slice(start,start+compressed);if(method===8){const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();let parts=[],total=0;while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>size){await reader.cancel();throw Error('ZIP size mismatch.');}parts.push(value);}data=new Uint8Array(total);let at=0;for(const part of parts){data.set(part,at);at+=part.length;}}
 if(data.length!==size||zipCRC(data)!==crc)throw Error('ZIP checksum mismatch.');if(ascii(data,0,4)==='20CM')saves.push({data,name:path.split('/').pop()});}
 if(saves.length!==1)throw Error('ZIP must contain exactly one Carbon PC save.');return saves[0];
}
function diff(a,b){if(a.length!==b.length)throw Error('Save lengths differ; direct comparison is not reliable.');let ranges=[],count=0;for(let i=0;i<a.length;){if(a[i]===b[i]){i++;continue;}const start=i;while(i<a.length&&a[i]!==b[i])i++;count+=i-start;ranges.push({start,end:i-1,length:i-start,before:Array.from(a.subarray(start,Math.min(i,start+12))),after:Array.from(b.subarray(start,Math.min(i,start+12)))});}return {count,ranges};}
root.CarbonCore={parse,importFile,diff,hex,zipCRC,carbonCRC};
})(typeof globalThis!=='undefined'?globalThis:window);
