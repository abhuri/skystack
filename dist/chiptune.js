// "Cloud Hop" • original SkyStack theme in C, 120 BPM, 32 bars.
// Render once into a looping buffer. No network, timers or per-frame sequencing.
const CloudHop=(()=>{
 const rate=24000,step=rate/8,bars=32,frames=bars*16*step;
 // Chord voicings: bass note followed by four notes for the second pulse voice.
 const chords={
  C:[36,60,64,67,71],G:[43,59,62,67,69],A:[45,60,64,67,69],
  E:[40,59,62,64,67],F:[41,57,60,64,65],D:[38,57,60,62,65],
  B:[35,59,62,67,71],X:[40,60,64,67,72],S:[43,60,62,65,67]
 };
 const harmony='CBAEFXDG'+'CBAEFDGC'+'FAEGFDGS'+'CBAEFXDG';
 // Each pair is a MIDI note and duration in sixteenths. Zero means rest.
 const hook=[
  '76 3 79 1 0 2 81 2 79 4 76 2 72 2',
  '74 3 71 1 0 2 74 2 79 4 0 2 74 2',
  '72 2 76 2 0 2 79 2 81 3 79 1 76 4',
  '71 2 74 2 76 6 0 2 67 2 71 2',
  '72 3 76 1 0 2 77 2 81 4 79 2 77 2',
  '76 2 72 2 0 2 67 2 72 4 0 2 76 2',
  '77 3 76 1 74 2 69 2 72 4 74 2 77 2',
  '79 4 0 2 74 2 71 3 72 1 74 2 0 2'
 ];
 const melody=[
  ...hook,
  hook[0],hook[1],
  '72 2 76 2 0 2 81 2 84 3 83 1 81 2 79 2',
  '76 6 0 2 74 2 71 2 67 2 71 2',
  '72 3 76 1 77 4 0 2 81 2 79 2 77 2',
  '74 3 77 1 81 4 77 2 74 2 0 2 72 2',
  '71 2 74 2 79 3 77 1 76 2 74 2 71 4',
  '72 6 0 2 67 2 72 2 76 2 79 2',
  '81 6 79 2 77 4 0 2 76 2',
  '72 3 76 1 81 4 0 2 79 2 76 4',
  '71 2 74 2 79 6 0 2 76 2 74 2',
  '71 4 0 2 67 2 74 4 79 4',
  '81 3 79 1 77 2 76 2 72 4 0 2 69 2',
  '74 4 77 2 81 2 84 4 81 4',
  '83 3 81 1 79 4 74 2 79 2 81 2 83 2',
  '84 6 0 2 79 3 77 1 74 2 0 2',
  ...hook.slice(0,4),
  '81 3 84 1 0 2 81 2 79 4 77 2 76 2',
  '79 3 76 1 72 4 0 2 67 2 72 2 76 2',
  '77 2 81 2 74 3 76 1 77 2 74 2 72 4',
  '71 2 74 2 79 4 0 2 67 2 71 2 74 2'
 ];
 function* render(buffer){
  let noise=1977;
  // A small, band-limited pulse wavetable keeps the bright voices soft on phones.
  function pulse(duty){
   const table=new Float32Array(1024);
   for(let i=0;i<1024;i++)for(let k=1;k<=9;k++){
    table[i]+=2*Math.sin(Math.PI*duty*k)*Math.cos(2*Math.PI*k*i/1024)/(Math.PI*k);
   }
   return table;
  }
  const square=pulse(.5),thin=pulse(.25);
  function tone(at,units,pitch,volume,wave){
   const from=at*step,inc=440*2**((pitch-69)/12)/rate;
   const len=Math.round(units*step),release=Math.min(620,len*.24);
   let phase=0;
   for(let i=0;i<len;i++){
    phase+=inc;if(phase>=1)phase--;
    const amp=Math.min(1,i/75,(len-i)/release)*(1-.36*i/len);
    const sample=wave?wave[Math.floor(phase*1024)]:1-4*Math.abs(Math.round(phase*16)/16-.5);
    buffer[(from+i)%frames]+=volume*sample*amp;
   }
  }
  function drum(at,kind,volume){
   const kick=kind===0,from=step*at,len=[3200,2100,690][kind];
   let phase=0,prev=0;
   for(let i=0;i<len;i++){
    const tail=1-i/len;
    phase+=(kick?53+111*tail**7:180)/rate;
    noise=(Math.imul(noise,1664525)+1013904223)>>>0;
    const n=noise/2147483648-1;
    const wave=kick?Math.sin(phase*2*Math.PI):kind===1?.72*n+.28*Math.sin(phase*2*Math.PI):.55*(n-prev);
    buffer[from+i]+=wave*tail**3*volume;prev=n;
   }
  }
  for(let b=0;b<bars;b++){
   const start=b*16,bridge=b>=16&&b<24;
   const line=melody[b].split(' ').map(Number);
   let pos=start;
   for(let i=0;i<line.length;i+=2){
    const pitch=line[i],len=line[i+1];
    if(pitch){
     tone(pos,len-.23,pitch,bridge?.155:.14,bridge?thin:square);
     tone(pos+3,len*.67,pitch,.033,thin); // dotted-eighth answer wraps across the seam
    }
    pos+=len;
   }
   if(pos!==start+16)throw Error('Bar '+b+' has incorrect duration');
   const chord=chords[harmony[b]],root=chord[0];
   const pattern=bridge?[1,3,2,4,2,3,4,3]:[1,2,3,2,4,3,2,3];
   for(let j=0;j<8;j++){
    if(j%2||b>=8)tone(start+j*2,1.23,chord[pattern[j]],j%2?.068:.036,thin);
    if(j%2||b>=24)drum(start+j*2,2,j%2?.049:.023);
   }
   tone(start,3.6,root,.124);tone(start+4,1.65,root+12,.08);
   tone(start+6,1.7,root+7,.094);tone(start+8,3.45,root,.121);
   tone(start+12,1.7,root+7,.095);tone(start+14,1.6,root+12,.073);
   drum(start,0,.105);drum(start+8,0,.083);
   if(!bridge||b>=20)drum(start+4,1,.067);
   drum(start+12,1,.077);
   if(b%8===7){drum(start+14,1,.046);drum(start+15,1,.047)}
   yield b;
  }
 }
 return {rate,frames,render};
})();
if(typeof module!=='undefined')module.exports=CloudHop;
