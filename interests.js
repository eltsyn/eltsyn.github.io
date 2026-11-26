(() => {
  'use strict';

  const tau = Math.PI * 2;
  const ink = '#f3aa66';
  const paper = '#e5ded0';
  const guide = '#67665c';
  const field = '#1d1d1a';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function line(ctx, x1, y1, x2, y2, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function circle(ctx, x, y, radius, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }

  function label(ctx, value, x, y, color = '#b7b3a6') {
    ctx.fillStyle = color;
    ctx.font = '12px Consolas, monospace';
    ctx.fillText(value, x, y);
  }

  let amplitude = .69;
  function pendulum(ctx, time) {
    const pivotX = 150, pivotY = 26, length = 101;
    const angleAt = t => amplitude * Math.cos(t * 2.5);
    const bobAt = a => [pivotX + length * Math.sin(a), pivotY + length * Math.cos(a)];
    const angle = angleAt(time);
    const [x, y] = bobAt(angle);

    ctx.setLineDash([2, 5]);
    line(ctx, pivotX, pivotY, pivotX, 144, guide);
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, length, Math.PI / 2 - .82, Math.PI / 2 + .82);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let tick = -4; tick <= 4; tick++) {
      const a = tick * .2;
      line(ctx, pivotX + 112 * Math.sin(a), pivotY + 112 * Math.cos(a),
        pivotX + 117 * Math.sin(a), pivotY + 117 * Math.cos(a), guide);
    }
    for (let i = 5; i > 0; i--) {
      const [px, py] = bobAt(angleAt(time - i * .07));
      circle(ctx, px, py, 8, 'rgba(243,170,102,' + (.115 - i * .016) + ')');
    }
    line(ctx, 124, 20, 176, 20, '#aaa79c', 2);
    for (let i = 128; i < 176; i += 8) line(ctx, i, 19, i + 4, 14, guide);
    line(ctx, pivotX, 21, pivotX, pivotY, paper, 3);
    line(ctx, pivotX, pivotY, x, y, paper, 1.8);
    circle(ctx, pivotX, pivotY, 4, field, ink);
    circle(ctx, x, y, 10, '#a2673f', ink);
    circle(ctx, x - 2.8, y - 3, 3.5, '#f7c796');
    label(ctx, Math.round(angle * 180 / Math.PI) + '°', 15, 22);
  }

  const nodes = [[30,85],[85,38],[79,132],[149,74],[148,141],[213,36],[215,121],[272,82]];
  const edges = [[0,1],[0,2],[1,3],[2,3],[2,4],[3,5],[3,6],[4,6],[5,7],[6,7]];
  const neighbors = nodes.map(() => []);
  for (const [a,b] of edges) { neighbors[a].push(b); neighbors[b].push(a); }
  const letter = i => String.fromCharCode(65 + i);

  // Each discovery records its predecessor, so the final line is the actual BFS path.
  function search(goal) {
    const parent = Array(nodes.length).fill(-1);
    const queue = [0], discoveries = [];
    parent[0] = 0;
    for (let head = 0; head < queue.length && parent[goal] < 0; head++) {
      const current = queue[head];
      for (const next of neighbors[current]) {
        if (parent[next] !== -1) continue;
        parent[next] = current;
        queue.push(next);
        discoveries.push([current, next]);
        if (next === goal) break;
      }
    }
    const path = [goal];
    while (path[0] !== 0) path.unshift(parent[path[0]]);
    return { goal, discoveries, path, duration: .35 + discoveries.length * .26 + (path.length - 1) * .26 };
  }

  let route = search(7);
  function drawEdge(ctx, a, b, progress, color, width) {
    const [x,y] = nodes[a], [tx,ty] = nodes[b];
    line(ctx,x,y,x + (tx-x)*progress,y + (ty-y)*progress,color,width);
  }
  function graph(ctx, time) {
    label(ctx, 'BFS', 15, 22);
    for (const [a,b] of edges) drawEdge(ctx,a,b,1,'#64645a',1);
    const progress = Math.max(0,(time - .35) / .26);
    const visited = new Set([0]);
    route.discoveries.forEach(([a,b], i) => {
      const part = Math.min(1, progress - i);
      if (part <= 0) return;
      drawEdge(ctx,a,b,part,'#bc9574',1.6);
      if (part === 1) visited.add(b);
    });
    const pathProgress = Math.max(0,progress - route.discoveries.length);
    for (let i = 1; i < route.path.length && i-1 < pathProgress; i++) {
      drawEdge(ctx,route.path[i-1],route.path[i],Math.min(1,pathProgress-i+1),ink,3);
    }
    nodes.forEach(([x,y],i) => {
      const onPath = route.path.includes(i) && route.path.indexOf(i) <= pathProgress;
      circle(ctx,x,y,9,onPath ? ink : field, visited.has(i) ? '#c79c77' : guide);
      if (i === route.goal) circle(ctx,x,y,13,'transparent',ink);
      label(ctx,letter(i),x-3.7,y+4,onPath ? field : paper);
    });
    if (time >= route.duration) label(ctx,route.path.map(letter).join('–'),15,175,ink);
  }

  // A trefoil centerline with circular cross-sections in the local normal plane.
  const segments = 54, sides = 8;
  function knotPoint(t) {
    const r = 2 + Math.cos(3*t);
    return [r*Math.cos(2*t), r*Math.sin(2*t), Math.sin(3*t)];
  }
  function unit(v) { const n = Math.hypot(...v); return v.map(value => value / n); }
  function cross(a,b) {
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  }
  const vertices = [], faces = [];
  for (let i = 0; i < segments; i++) {
    const t = tau * i / segments;
    const p = knotPoint(t), ahead = knotPoint(t + .001), behind = knotPoint(t - .001);
    const tangent = unit(ahead.map((v,k) => v - behind[k]));
    const u = unit(cross(tangent, [0,0,1])), v = cross(tangent,u);
    for (let j = 0; j < sides; j++) {
      const a = tau * j / sides;
      vertices.push(p.map((value,k) => value + .34*(Math.cos(a)*u[k] + Math.sin(a)*v[k])));
      const nextI = (i+1) % segments, nextJ = (j+1) % sides;
      faces.push([i*sides+j, nextI*sides+j, nextI*sides+nextJ, i*sides+nextJ]);
    }
  }

  let yaw = .26, pitch = .82, dragging = false;
  function mesh(ctx) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    function project([x,y,z]) {
      const depth = sy*x + cy*y;
      return [cy*x - sy*y, cp*depth - sp*z, sp*depth + cp*z];
    }
    const projected = vertices.map(project);
    const sorted = faces.map(face => ({face, depth:face.reduce((sum,i) => sum + projected[i][2],0)/4}));
    sorted.sort((a,b) => a.depth - b.depth);
    ctx.save();
    ctx.translate(150,87);
    ctx.scale(25,25);
    ctx.lineWidth = .034;
    ctx.lineJoin = 'round';
    for (const {face,depth} of sorted) {
      ctx.beginPath();
      face.forEach((index,j) => {
        const [x,y] = projected[index];
        if (j === 0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      });
      ctx.closePath();
      ctx.fillStyle = '#26251f';
      ctx.fill();
      ctx.strokeStyle = depth > .5 ? '#e7ac7c' : '#937657';
      ctx.stroke();
    }
    ctx.restore();
    for (const [i, axis] of [[0,'x'],[1,'y'],[2,'z']]) {
      const direction = [0,0,0];
      direction[i] = 1;
      const [x,y] = project(direction);
      line(ctx,28,151,28+x*13,151+y*13,guide);
      label(ctx,axis,25+x*22,155+y*22);
    }
  }

  const scenes = [makeScene('pendulum',pendulum), makeScene('graph',graph), makeScene('mesh',mesh)];
  function makeScene(id, draw) {
    const button = document.getElementById(id);
    const canvas = button.querySelector('canvas');
    return {button,canvas,ctx:canvas.getContext('2d'),draw,time:0,visible:false};
  }
  const [swing, network, model] = scenes;
  if (!scenes.every(scene => scene.ctx)) return;
  if (motion.matches) network.time = route.duration;

  function fit(canvas) {
    const scale = Math.min(canvas.clientWidth/300,canvas.clientHeight/185);
    return {scale,x:(canvas.clientWidth-300*scale)/2,y:(canvas.clientHeight-185*scale)/2};
  }
  function paint(s) {
    const {ctx,canvas} = s;
    const dpr = Math.min(window.devicePixelRatio || 1,2);
    const w = Math.round(canvas.clientWidth*dpr), h = Math.round(canvas.clientHeight*dpr);
    if (!w || !h) return;
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,w,h);
    const {scale,x,y} = fit(canvas);
    ctx.setTransform(scale*dpr,0,0,scale*dpr,x*dpr,y*dpr);
    s.draw(ctx,s.time);
  }

  let frame = 0, last = 0;
  function ticking(s) { return s.visible && (s !== network || s.time < route.duration); }
  function schedule() {
    if (!frame && !motion.matches && !document.hidden && scenes.some(ticking)) frame = requestAnimationFrame(step);
  }
  function step(now) {
    frame = 0;
    if (motion.matches || document.hidden) { last = 0; return; }
    if (!last || now - last >= 30) {
      const dt = last ? Math.min((now-last)/1000,.08) : 0;
      last = now;
      for (const s of scenes.filter(ticking)) {
        s.time += dt;
        if (s === model && !dragging) yaw += dt*.36;
        paint(s);
      }
    }
    schedule();
    if (!frame) last = 0;
  }
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const s = scenes.find(item => item.button === entry.target);
      s.visible = entry.isIntersecting;
      if (s.visible) paint(s);
    }
    schedule();
  });
  const resize = new ResizeObserver(entries => {
    for (const entry of entries) paint(scenes.find(s => s.canvas === entry.target));
  });
  for (const s of scenes) {
    s.button.disabled = false;
    visibility.observe(s.button);
    resize.observe(s.canvas);
  }
  motion.addEventListener('change',() => {
    last = 0;
    if (motion.matches) { network.time = route.duration; paint(network); }
    schedule();
  });
  document.addEventListener('visibilitychange',() => { last = 0; schedule(); });

  swing.button.addEventListener('click',() => {
    amplitude = amplitude > 0 ? -.85 : .85;
    swing.time = 0;
    paint(swing);
  });
  network.button.addEventListener('click',event => {
    const {scale,x,y} = fit(network.canvas);
    const rect = network.canvas.getBoundingClientRect();
    const px = (event.clientX-rect.left-x)/scale, py = (event.clientY-rect.top-y)/scale;
    const hit = event.detail ? nodes.findIndex(([nx,ny]) => Math.hypot(px-nx,py-ny) <= 23) : -1;
    const choices = [7,4,5,6,3];
    const goal = hit > 0 ? hit : choices[(choices.indexOf(route.goal)+1)%choices.length];
    route = search(goal);
    network.time = motion.matches ? route.duration : 0;
    paint(network);
    schedule();
  });
  let pointer = null, startX = 0, startY = 0, startYaw = 0, startPitch = 0, moved = false;
  model.button.addEventListener('pointerdown',event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = event.pointerId;
    startX = event.clientX; startY = event.clientY;
    startYaw = yaw; startPitch = pitch;
    moved = false; dragging = true;
    model.button.setPointerCapture(pointer);
  });
  model.button.addEventListener('pointermove',event => {
    if (event.pointerId !== pointer) return;
    const dx = event.clientX-startX, dy = event.clientY-startY;
    if (Math.hypot(dx,dy) < 4 && !moved) return;
    moved = true;
    yaw = startYaw+dx*.017;
    pitch = Math.max(-1.45,Math.min(1.45,startPitch+dy*.012));
    paint(model);
  });
  model.button.addEventListener('lostpointercapture',() => { pointer = null; dragging = false; });
  model.button.addEventListener('click',event => {
    if (moved && event.detail) return;
    yaw += Math.PI/4;
    paint(model);
  });
  model.button.addEventListener('keydown',event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    yaw += event.key === 'ArrowRight' ? .24 : -.24;
    paint(model);
  });
})();
