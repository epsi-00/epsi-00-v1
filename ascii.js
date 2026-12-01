/* ===== ASCII portrait: changeable settings  ===== */
const ASCII_BASE = [150, 150, 150]; 
const ASCII_GLOW = [255, 120, 120]; 
const ASCII_RADIUS = 70; 
const ASCII_RAMP = " .:-=+*#%@"; 

function initAscii() {
  const canvas = document.getElementById("ascii");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const rows = ASCII_ROWS.length;
  const cols = ASCII_ROWS[0].length;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // glow[y][x] is 0 (normal) up to 1 (fully lit) for every character
  const glow = ASCII_ROWS.map(() => new Array(cols).fill(0));
  const mouse = { x: -9999, y: -9999 };
  let cw = 0; 
  let ch = 0; 
  let running = false;

  const mix = (a, b, k) => Math.round(a + (b - a) * k);


  function resize() {
    const w = canvas.clientWidth;
    if (!w) return; 
    const dpr = window.devicePixelRatio || 1;
    cw = w / cols;
    ch = cw * 2;
    canvas.style.height = rows * ch + "px";
    canvas.width = w * dpr;
    canvas.height = rows * ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = cw / 0.6 + "px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, cols * cw, rows * ch);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const c = ASCII_ROWS[y][x];
        if (c === " ") continue;
        const level = ASCII_RAMP.indexOf(c); 
        const lit = glow[y][x];
        const shown = ASCII_RAMP[Math.min(9, level + Math.round(lit * 4))];
        const bright = 0.35 + 0.65 * (level / 9);
        const r = mix(ASCII_BASE[0] * bright, ASCII_GLOW[0], lit);
        const g = mix(ASCII_BASE[1] * bright, ASCII_GLOW[1], lit);
        const b = mix(ASCII_BASE[2] * bright, ASCII_GLOW[2], lit);
        ctx.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
        ctx.fillText(shown, x * cw + cw / 2, y * ch + ch / 2);
      }
    }
  }

  function frame() {
    let active = false;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (ASCII_ROWS[y][x] === " ") continue;
        const dx = (x + 0.5) * cw - mouse.x;
        const dy = (y + 0.5) * ch - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const target = dist < ASCII_RADIUS ? 1 - dist / ASCII_RADIUS : 0;
        const speed = reduceMotion ? 1 : target > glow[y][x] ? 0.35 : 0.06; 
        glow[y][x] += (target - glow[y][x]) * speed;
        if (glow[y][x] < 0.01 && target === 0) glow[y][x] = 0;
        if (glow[y][x] > 0) active = true;
      }
    }
    draw();
    if (active) requestAnimationFrame(frame);
    else running = false;
  }

  function start() {
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  }

  canvas.addEventListener("pointermove", (e) => {
    const box = canvas.getBoundingClientRect();
    mouse.x = e.clientX - box.left;
    mouse.y = e.clientY - box.top;
    start();
  });
  canvas.addEventListener("pointerleave", () => {
    mouse.x = -9999;
    mouse.y = -9999;
    start();
  });

  new ResizeObserver(resize).observe(canvas.parentElement);
  resize();
}

/* ===== the portrait itself ===== */
const ASCII_ROWS = [
  "                                                                                        ",
  "                                                                                        ",
  "                                                                                        ",
  "                                   ++#%@@@%%%#***##%%#**                                ",
  "                               =+#%%%@@@@@@%%%#####%%%%%%%#                             ",
  "                            -+###%%@@@@@%######%%%%%%%@@%%%@%*                          ",
  "                          -%%%%%%@@%%#**++##%%%%%@@@@@@@@@@@@@@#                        ",
  "                         *@%%%%%#*+=-------=+*##%%%@@@@@@@@@@@@@@+                      ",
  "                       -%@@@%+-::.....:::::--==*##%%@@@@@@@@@@@@@@*                     ",
  "                      -%%@%=:............:::--==+*#%%@@@@@@@@@@@@@@#                    ",
  "                     =%%@#:..............:::---==++*#%@@@@@@@@@@@@@@*                   ",
  "                    .%%%#................:::---===+*##%@@@@@@@@@@@@@@*                  ",
  "                    *@%%:................:::----==+**#%@@@@@@@@@@@@@@@=                 ",
  "                   =%@@+..................::::--==+**##%@@@@@@@@@@@@@@%:                ",
  "                  -%%@@-...............:-==+++++****####%@@@@@@@@@@@@@@*.               ",
  "                  *%@@%::----:......:-=+**++=====+*#%####%@@@@@@@@@@@@@@+               ",
  "                 +%@@@+----==--:...:----::..::-==++*######%%@@@@@@@@@@@@%=              ",
  "                 %@@%*-......:::....:-:.....:-=++++***##*##%@@@@@@@@%@@@@#-             ",
  "                -@#*#%=...:--:::...:--::-++=#@%%#**+=+*#*###%@@@@@%%%#%@@@*             ",
  "                =*=%%%%-#+-#@%=-:.:====-==::=*****-*+++***##%@@@@@@%%%#@@@@+            ",
  "                +==%%%@-=---=-:-..:--+=-::---=======+++**###%%%%@@%%%%#@@@@%:           ",
  "                #@-#%@#:::::..::..-+=-=::::::::::=-=++**####%%%%@@@%%#@@@@@@-           ",
  "                #@%=*@+.......:...-++==-:.......--==+**####%%%%#@@%%%@@@%@@@*.          ",
  "                #@@@*=:.......:...-+++++-:.....:-==+**#####%%#%@%%%%@@@@%%@@#           ",
  "                -@@@@@#....::-...:+*===**-:..:--==++*######%%%%%%%%@@@@@%%@@#           ",
  "                 %*%@@@........==+#%@%###:...::-==+*#######%#%%%%%@@@@@@%%@@+           ",
  "                 =#+%@@+...:......-=+=--::::---==+**#######%%@%%%@@@@@@@@@@@:           ",
  "                  *-:%@@+:-:........:::::---=+*==+*########%@@@@@@@@@@@@@@@@            ",
  "                   *-:%@@+::-::--:-=++++**###*+-==*#######%%@@@@@@@@@%%@@@@*            ",
  "                     -:%@@=:::----==-==+***+=+-=+*#######%%@@@@@@@@@@@@@@@%-            ",
  "                        =#@=:::-:.::-=*###*+++=+**#####%%%%@@@@@@@@@@@@@@@%=.           ",
  "                         .%%=:::-=++*****+++++++**####%%%%%@@@@@@@@@@@@@@@@%+-.         ",
  "                         =%%%+::.....:----=+++**###%%%%%%%%@@@@@@@@@@@@@@@@@@%#+:       ",
  "                       -#%#%%%*:...:::---==+*###%%%%%%%%%%%%@@@@@@@@@@@@@@@@@@@         ",
  "                     -+==##%%%@#-:----=++**#%%%%%%%%%%%%%%%%%@@@@@@@@@@@@@@@@@          ",
  "                   .: .-#*%%%%@@@##*#*######%%%%%%%%%%%%%%#%%%%%%%%@@@@@@@@@            ",
  "                     :---*%%%@@%#%@@#=@%*+*####%%%%%%%%############*#%%%%%%             ",
  "                       :*%%%%%%%%@@@##@@@+++******#####******+++=+#%%@@@@               ",
  "                      =%%%#*-:+#*@@@@@@@@@+=++++++++**+++++++=--*%%%%%                  ",
  "                     -::-     +%@@%%@@@@@@%========++++++===--+%%%%                     ",
  "                             %%%%%%@@@@@@@%===============-:=%%%                        ",
  "                             %%%%%%%%%@%@#=--------====--::*                            ",
  "                                   %%%%@*:::----------                                  ",
  "                                                                                        "
];

initAscii();