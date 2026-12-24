let ctx=null,master=null,active=false,nodes=[],timer=null;
const makeNoise=(context)=>{
  const buffer=context.createBuffer(1,context.sampleRate*3,context.sampleRate);
  const data=buffer.getChannelData(0);
  let last=0;
  for(let i=0;i<data.length;i++){last=(last+.025*(Math.random()*2-1))/.975;data[i]=last*.22}
  const source=context.createBufferSource();source.buffer=buffer;source.loop=true;return source;
};
function drone(freq,detune,volume){
  const a=ctx.createOscillator(),b=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
  a.type="sawtooth";b.type="sine";a.frequency.value=freq;b.frequency.value=freq*.501;b.detune.value=detune;
  filter.type="lowpass";filter.frequency.value=210;gain.gain.value=volume;
  a.connect(filter);b.connect(filter);filter.connect(gain);gain.connect(master);a.start();b.start();nodes.push(a,b,filter,gain);
}
function distantTone(){
  if(!active||!ctx)return;
  const notes=[41.2,43.65,46.25,55,61.74,65.4,82.4];
  const osc=ctx.createOscillator(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
  osc.type="sine";osc.frequency.value=notes[Math.floor(Math.random()*notes.length)];
  pan.pan.value=Math.random()*1.5-.75;
  const now=ctx.currentTime,duration=5+Math.random()*8;
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.025+Math.random()*.018,now+duration*.25);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
  osc.connect(gain);gain.connect(pan);pan.connect(master);osc.start(now);osc.stop(now+duration+.1);
}
export async function startHorrorAudio(){
  if(active)return;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  ctx=ctx||new Audio();await ctx.resume();master=ctx.createGain();master.gain.value=.48;master.connect(ctx.destination);
  const low=ctx.createBiquadFilter();low.type="lowpass";low.frequency.value=380;
  const noise=makeNoise(ctx),noiseGain=ctx.createGain();noiseGain.gain.value=.045;noise.connect(low);low.connect(noiseGain);noiseGain.connect(master);noise.start();nodes.push(noise,low,noiseGain);
  drone(43.65,-7,.09);drone(65.4,5,.035);drone(82.4,-12,.018);
  const lfo=ctx.createOscillator(),lfoGain=ctx.createGain();lfo.frequency.value=.075;lfoGain.gain.value=85;lfo.connect(lfoGain);lfoGain.connect(low.frequency);lfo.start();nodes.push(lfo,lfoGain);
  active=true;distantTone();timer=setInterval(distantTone,6500);
}
export async function stopHorrorAudio(){
  active=false;if(timer)clearInterval(timer);timer=null;
  if(master&&ctx){const old=master,oldNodes=nodes.slice();nodes=[];master=null;old.gain.setTargetAtTime(0,ctx.currentTime,.25);setTimeout(()=>{for(const n of oldNodes){try{n.stop?.();n.disconnect?.()}catch{}}try{old.disconnect()}catch{}},1100)}
}
export function horrorAudioActive(){return active}
