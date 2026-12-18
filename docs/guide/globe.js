// Orthographic globe. Canvas interaction is mirrored by the location selector/list.
function createGlobe(canvas, initial, onSelect) {
  const rad = Math.PI / 180;
  const ctx = canvas.getContext('2d');
  const vector = (lat, lon) => {
    const a = lat * rad, b = lon * rad;
    return [Math.cos(a)*Math.cos(b), Math.cos(a)*Math.sin(b), Math.sin(a)];
  };
  const dots = [];
  for (const [lat, ...ranges] of land) {
    for (let i = 0; i < ranges.length; i += 2) {
      for (let lon = ranges[i]; lon < ranges[i+1]+0.01; lon += 1.2) dots.push(vector(lat, lon));
    }
  }
  const coords = new Map(places.map(p => [p, vector(p.lat, p.lon)]));
  let active = initial, visible = places, markers = [], lon = initial.lon - 17, lat = initial.lat-8;
  let redraw, drag, size;
  const draw = () => {
    const w = canvas.clientWidth;
    if (!w) return;
    const density = Math.min(2, window.devicePixelRatio || 1);
    if (size !== w) {
      size = w;
      canvas.width = Math.round(w*density);
      canvas.height = canvas.width;
    }
    const R = 242;
    const scale = canvas.width / 600;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0,0,600,600);
    ctx.translate(300,300);
    const c = Math.cos(lon*rad), s = Math.sin(lon*rad);
    const a = Math.cos(lat*rad), b = Math.sin(lat*rad);
    const project = ([x,y,z]) => {
      const f = x*c + y*s;
      return [R*(y*c-x*s), R*(b*f-z*a), a*f+z*b];
    };
    function circle(x,y,r,color,stroke=false) {
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
      if(stroke) { ctx.strokeStyle=color;ctx.stroke(); }
      else {ctx.fillStyle=color;ctx.fill();}
    }
    const glow = ctx.createRadialGradient(0,0,207,0,0,300);
    glow.addColorStop(0,'#037bb500'); glow.addColorStop(.38,'#0074d255');glow.addColorStop(.52,'#0367b02d'); glow.addColorStop(1,'#0047aa00');
    circle(0,0,300,glow);
    const sphere = ctx.createRadialGradient(-53,-47,25,0,0,R);
    sphere.addColorStop(0,'#031a32'); sphere.addColorStop(.64,'#041327');sphere.addColorStop(.92,'#082247');sphere.addColorStop(.988,'#154170');sphere.addColorStop(1,'#3fa8de');
    circle(0,0,R,sphere);
    ctx.lineWidth=.8;
    circle(0,0,R+11,'#4583cd55',true);
    ctx.setLineDash([.8,6]); circle(0,0,R+20,'#61acdeac',true);ctx.setLineDash([]);
    // Latitude and longitude grid clipped to the visible hemisphere.
    function curve(points, stroke, width) {
      ctx.beginPath();
      let last=false;
      for(const [x,y,z] of points) {
        if (z>0 || Math.hypot(x,y)>R+1) {
          if (last) ctx.lineTo(x,y);else ctx.moveTo(x,y);
          last=true;
        } else last=false;
      }
      ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();
    }
    for (let i=-75;i<=75;i+=15) {
      const pts=[];
      for(let j=0;j<=360;j+=3)pts.push(project(vector(i,j)));
      curve(pts,'#3c80bc44',.68);
    }
    for(let j=-180;j<180;j+=15){
      const pts=[];
      for(let i=-90;i<=90;i+=2)pts.push(project(vector(i,j)));
      curve(pts,'#3c80bc44',.68);
    }
    const palette = ['#1d63ab','#267ac2','#2b96d6','#40b7eb','#61d8f6'];
    const batches = palette.map(()=>new Path2D());
    for(const v of dots) {
      const [x,y,z] = project(v);
      if(z<.015) continue;
      const r=.64+.78*z;
      const bin=Math.min(4,Math.max(0,Math.floor((.32+.45*z-.18*y/R-.14*x/R)*5)));
      const path=batches[bin];
      path.moveTo(x+r,y);path.arc(x,y,r,0,2*Math.PI);
    }
    batches.forEach((path,i)=>{ctx.fillStyle=palette[i];ctx.fill(path);});
    const start = coords.get(active);
    // Stylized links only. They do not imply measured traffic.
    const ends = ['New York','London','Singapore','Tokyo','Sydney','San Francisco','Mumbai','Dubai','Santiago','Seoul','Taiwan','Cape Town'];
    const links = places.filter(p=>p!==active && ends.includes(p.en) && visible.includes(p));
    for(const [idx,p] of links.entries()){
      const end=coords.get(p);
      const dist = Math.acos(Math.max(-1,Math.min(1,start.reduce((t,v,i)=>t+v*end[i],0))));
      if(dist < .09 || dist>2.98) continue;
      const pts=[];
      for(let i=0;i<=70;i++){
        const t=i/70;
        const m=Math.sin((1-t)*dist), n=Math.sin(t*dist), h=1+Math.sin(t*Math.PI)*Math.min(.23,dist*.14);
        pts.push(project(start.map((v,k)=>(v*m+end[k]*n)*h/Math.sin(dist))));
      }
      if(project(start)[2] < 0) continue;
      curve(pts,idx%3===0?'#a48bffb0':'#4fe6ffd0',1.3);
      const [x,y,z]=pts[18+idx*13%38];
      if(z>0 || Math.hypot(x,y)>R+1)circle(x,y,2,'#caffff');
    }
    markers=[];
    for (const p of [...visible.filter(p=>p!==active),active]){
      if(!visible.includes(p))continue;
      const [x,y,z] = project(coords.get(p));
      if (z<.045) continue;
      const chosen=p===active;
      const radius=chosen?6.5:2.45+Math.min(3.3, Math.sqrt(p.n)/6);
      const halo=ctx.createRadialGradient(x,y,0,x,y,radius*4);
      halo.addColorStop(0,chosen?'#ff961ce6':'#06e9ffbb');halo.addColorStop(1,chosen?'#ff961c00':'#06e9ff00');
      circle(x,y,radius*4,halo);
      ctx.lineWidth=1.2;
      circle(x,y,radius+3,chosen?'#ffbe6e':'#60edff99',true);
      circle(x,y,radius,chosen?'#ff9d29':'#48ecff');
      circle(x,y,radius*.56,'#edffff');
      markers.push({x,y,p});
    }
    const m=markers.find(m=>m.p===active);
    if(m){
      const dx=m.x>106?-1:1,dy=m.y < -140?1:-1;
      ctx.font='600 16px "PingFang TC","Microsoft JhengHei",sans-serif';
      const label=active.name+'   '+active.n.toLocaleString('en-US');
      const tw=ctx.measureText(label).width+26;
      const tx=Math.min(284-tw,Math.max(-284,m.x+(dx>0?59:-59-tw)));
      const ty=m.y+dy*66;
      ctx.strokeStyle='#ffbd68';ctx.lineWidth=1.5;ctx.beginPath();
      ctx.moveTo(m.x+dx*8,m.y+dy*8);ctx.lineTo(m.x+dx*43,ty);
      ctx.lineTo(tx+(dx>0?0:tw),ty);ctx.stroke();
      ctx.fillStyle='#081628f2';ctx.beginPath();ctx.roundRect(tx,ty-18,tw,36,7);ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff0d2';ctx.textBaseline='middle';ctx.fillText(label,tx+13,ty+1);
    }
  };
  const paint=()=>{cancelAnimationFrame(redraw);redraw=requestAnimationFrame(draw);};
  const resize=new ResizeObserver(paint);resize.observe(canvas);
  function hit(e) {
    const rect=canvas.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width*600-300,y=(e.clientY-rect.top)/rect.height*600-300;
    return markers.map(m=>({...m,d:Math.hypot(x-m.x,y-m.y)})).sort((a,b)=>a.d-b.d).find(m=>m.d<15);
  }
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,y:e.clientY,lon,lat,move:false};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag){const m=hit(e);canvas.style.cursor=m?'pointer':'grab';canvas.title=m?m.p.name+' · '+m.p.n+' 個節點':'拖曳地球以旋轉';return;}
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>4)drag.move=true;
    if(drag.move){
      lon=drag.lon-dx/canvas.clientWidth*160;
      lat=Math.min(80,Math.max(-80,drag.lat+dy/canvas.clientWidth*140));paint();
    }
  };
  canvas.onpointerup=e=>{
    const m=drag && !drag.move && hit(e);
    drag=null;
    if(m) onSelect(m.p);
  };
  canvas.onpointercancel=()=>{drag=null;};
  draw();
  return {
    focus(p, subset=places) {active=p;visible=subset;lon=p.lon-17;lat=p.lat-8;draw();},
    dispose(){resize.disconnect();cancelAnimationFrame(redraw);}
  };
}
