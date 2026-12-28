import {
  ExtrudeGeometry,
  TorusGeometry,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Shape,
  Texture,
  Vector2,
  WebGLRenderer,
} from "three";

const size = 1254;
const half = size / 2;
const depth = 48;

// One uninterrupted outline traced on the original 1254px artwork.
const silhouette =
  "M399 363Q433 249 558 249H733Q878 249 911 419Q1014 452 1014 565V692Q1014 859 851 859H532C453 859 421 773 468 714L628 531H414Q356 531 356 592V705Q368 687 391 687H415Q446 687 446 718V795Q446 906 537 906H677Q713 906 730 880Q736 871 749 871H824Q859 872 847 911Q805 1019 688 1019H521Q377 1019 338 857Q238 824 238 711V590Q238 418 411 418H705C778 418 802 500 755 552L579 748H837Q897 748 897 686V589Q882 615 850 615H826Q795 615 795 580V441Q795 371 725 371H565Q542 371 522 391Q516 397 503 397H428Q394 397 399 363Z";

function profile(path: string) {
  const shape = new Shape();
  for (const segment of path.match(/[A-Z][^A-Z]*/g)!) {
    const values = segment.slice(1).trim().split(/\s+/).map(Number);
    const [a, b, c, d, e, f] = values;
    switch (segment[0]) {
      case "M":
        shape.moveTo(a, -b);
        break;
      case "H":
        shape.lineTo(a, shape.currentPoint.y);
        break;
      case "V":
        shape.lineTo(shape.currentPoint.x, -a);
        break;
      case "Q":
        shape.quadraticCurveTo(a, -b, c, -d);
        break;
      case "C":
        shape.bezierCurveTo(a, -b, c, -d, e, -f);
        break;
      case "L":
        shape.lineTo(a, -b);
        break;
      case "Z":
        shape.closePath();
    }
  }
  return new ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 28,
  });
}

const vertexShader = `
varying vec3 facing;
varying vec3 point;
varying vec2 artwork;
varying float side;
varying float layer;
void main(){
  vec4 view=modelViewMatrix*vec4(position,1.);
  facing=normalMatrix*normal;
  point=view.xyz;
  artwork=position.xy/1254.+.5;
  side=1.-abs(normal.z);
  layer=position.z/48.+.5;
  gl_Position=projectionMatrix*view;
}`;

// Keep the photographic front intact. Light the new cut faces as polished blue glass.
const fragmentShader = `
uniform sampler2D image;
uniform vec2 pointer;
uniform float scrollAmount;
varying vec3 facing;
varying vec3 point;
varying vec2 artwork;
varying float side;
varying float layer;
void main(){
  vec3 n=normalize(facing);
  vec3 v=normalize(-point);
  vec3 r=reflect(-v,n);
  vec3 color=texture2D(image,artwork).rgb;
  float rim=pow(1.-abs(dot(n,v)),3.);
  if(side>.5){
    float band=sin(4.5*r.x+3.*r.y+2.*r.z+3.*layer);
    color=mix(vec3(.012,.155,.29),vec3(.12,.58,.78),.5+.45*band);
    color+=vec3(.38,.5,.62)*pow(max(0.,band),8.);
    color+=vec3(.48,.69,.8)*(smoothstep(.91,1.,layer)+1.-smoothstep(.015,.1,layer));
  }else{
    float line=point.x*.002+point.y*.0008+1.2*n.x+.48*n.y
              -pointer.x*.55+pointer.y*.22-2.2*scrollAmount+.97;
    float gleam=.40*exp(-88.*line*line)+.13*exp(-10.*line*line);
    color=mix(color,vec3(.94,.99,1.),gleam+rim*.35);
    color*=.86+.14*abs(n.z);
  }
  gl_FragColor=vec4(color,1.);
}`;

export function mountGlass(host: HTMLDivElement, image: HTMLImageElement) {
  const hero = host.closest<HTMLElement>(".hero")!;

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new Scene();
  const camera = new PerspectiveCamera(23, 1, 1, 5000);
  camera.position.z = half / Math.tan((camera.fov * Math.PI) / 360);
  const texture = new Texture(image);
  texture.needsUpdate = true;
  const pointer = new Vector2();
  const target = new Vector2();
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      image: { value: texture },
      pointer: { value: pointer },
      scrollAmount: { value: 0 },
    },
  });
  const logo = new Mesh(profile(silhouette), material);
  logo.geometry.translate(-half, half, -depth / 2);
  scene.add(logo);

  // Reflect strips of studio lighting around the polished metal orbit.
  const orbit = new Mesh(
    new TorusGeometry(567, 8, 24, 256),
    new ShaderMaterial({
      vertexShader,
      fragmentShader: `
      varying vec3 facing;
      varying vec3 point;
      void main(){
        vec3 r=reflect(normalize(point),normalize(facing));
        float y=r.y+.24*r.x+.14*sin(5.*r.z);
        float light=.08+.79*smoothstep(-.1,.26,y);
        light+=.83*exp(-38.*pow(abs(y+.52),2.));
        light+=.56*exp(-380.*pow(abs(y-.018),2.));
        light-=.57*smoothstep(.51,.64,y)*(1.-smoothstep(.66,.83,y));
        light+=pow(abs(r.x),24.);
        gl_FragColor=vec4(light*vec3(.96,.98,1.)+vec3(.0,.018,.04),1.);
      }
    `,
    }),
  );
  scene.add(orbit);

  let frame = 0,
    last = 0,
    progress = 0,
    scrollTarget = 0,
    visible = true;
  function render(time: number) {
    frame = 0;
    if (!visible) return;
    const delta = Math.min(50, time - last || 16);
    last = time;
    pointer.lerp(target, 1 - Math.exp(-delta / 110));
    progress += (scrollTarget - progress) * (1 - Math.exp(-delta / 76));
    if (Math.abs(scrollTarget - progress) < 0.0005) progress = scrollTarget;
    logo.rotation.set(
      0.15 - pointer.y * 0.22 + progress * 0.15,
      -0.36 + pointer.x * 0.38 + progress * 0.48,
      0.2 - 0.23 * progress,
    );
    orbit.rotation.set(
      -1.34 - pointer.y * 0.13,
      0,
      0.48 + pointer.x * 0.12 - progress * 0.27,
      "ZXY",
    );
    logo.position.set(pointer.x * 10, pointer.y * 9, 0);
    material.uniforms.scrollAmount.value = progress;
    renderer.render(scene, camera);
    if (!host.classList.contains("live")) host.classList.add("live");
    if (
      progress !== scrollTarget ||
      pointer.distanceToSquared(target) > 0.000001
    )
      request();
  }
  function request() {
    if (!frame && visible) frame = requestAnimationFrame(render);
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    const box = host.getBoundingClientRect();
    target
      .set(
        ((e.clientX - box.left) / box.width) * 2 - 1,
        1 - ((e.clientY - box.top) / box.height) * 2,
      )
      .clampScalar(-1, 1);
    request();
  }
  function reset() {
    target.set(0, 0);
    request();
  }
  function scroll() {
    const rect = hero.getBoundingClientRect();
    visible = rect.bottom > 0 && rect.top < innerHeight;
    scrollTarget = Math.min(1, Math.max(0, -rect.top / rect.height));
    if (!visible || last === 0) progress = scrollTarget;
    request();
  }
  function resize() {
    const scale = Math.min(devicePixelRatio * 1.5, 2);
    const pixels = Math.min(1800, Math.round(host.clientWidth * scale));
    renderer.setSize(pixels, pixels, false);
    scroll();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(hero);
  observer.observe(host);
  hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerleave", reset);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", resize);
  window.addEventListener("blur", reset);
  canvas.addEventListener("webglcontextlost", dispose);
  resize();
  host.append(canvas);
  function dispose() {
    canvas.removeEventListener("webglcontextlost", dispose);
    hero.removeEventListener("pointermove", move);
    hero.removeEventListener("pointerleave", reset);
    window.removeEventListener("scroll", scroll);
    window.removeEventListener("resize", resize);
    window.removeEventListener("blur", reset);
    observer.disconnect();
    cancelAnimationFrame(frame);
    host.classList.remove("live");
    canvas.remove();
    logo.geometry.dispose();
    orbit.geometry.dispose();
    orbit.material.dispose();
    material.dispose();
    texture.dispose();
    renderer.dispose();
  }
  return dispose;
}
