// Tabelle dati e punti dei droni
let tableCharlie, tableBravo, tableAlfa;
let pointsCharlie = [], pointsBravo = [], pointsAlfa = [];
let tMin, tMax, tNow;
let playing = true;

// Carica i CSV dei droni
function preload() {
  tableCharlie = loadTable("drone_charlie_data.csv", "csv", "header");
  tableBravo   = loadTable("drone_bravo_data.csv",   "csv", "header");
  tableAlfa    = loadTable("drone_alfa_data.csv",    "csv", "header");
}

// Setup della scena 3D
function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  textSize(16);
  noFill();

  // Legge i punti da una tabella CSV
  function readPoints(table) {
    return table.getRows().map(row => ({
      x: float(row.get("x_pos")),
      y: float(row.get("y_pos")),
      z: float(row.get("z_pos")),
      t: float(row.get("timestamp"))
    }));
  }

  // Trasforma i dati CSV in array di punti
  pointsCharlie = readPoints(tableCharlie);
  pointsBravo   = readPoints(tableBravo);
  pointsAlfa    = readPoints(tableAlfa);

  // Determina il tempo minimo e massimo dei dati
  tMin = Math.min(pointsCharlie[0].t, pointsBravo[0].t, pointsAlfa[0].t);
  tMax = Math.max(
    pointsCharlie.at(-1).t,
    pointsBravo.at(-1).t,
    pointsAlfa.at(-1).t
  );
  tNow = tMin;
}

//disegno
function draw() {
  background(10);
  orbitControl(); // Permette rotazione e zoom con mouse

  stroke(50);
  drawGrids(600, 50); // Griglie 3D
  strokeWeight(1);
  drawAxes(600);       // Assi XYZ

  // Aggiorna il tempo dei droni
  if (playing) {
    tNow += 0.1;
    if (tNow > tMax) tNow = tMin;
  }

  // Disegna ogni drone con la sua scia
  drawDrone(pointsCharlie, tNow, color(255, 100, 100));
  drawDrone(pointsBravo,   tNow, color(100, 255, 100));
  drawDrone(pointsAlfa,    tNow, color(100, 100, 255));
}

function drawDrone(points, t, col) {
  const pos = getInterpolatedPos(points, t);

  stroke(col);
  strokeWeight(5); 
  beginShape();
  for (let p of points) {
    if (p.t > t) break;
    vertex(p.x * 200, -p.z * 200, p.y * 200);
  }
  endShape();

  // Disegna il drone come sfera
  push();
  translate(pos.x * 200, -pos.z * 200, pos.y * 200);
  noStroke();
  fill(col);
  sphere(8);
  pop();

  strokeWeight(1); // Ripristina lo spessore di default per altri elementi
}


// Interpolazione lineare tra due punti per ottenere la posizione corrente
function getInterpolatedPos(points, t) {
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (t >= a.t && t <= b.t) {
      const f = (t - a.t) / (b.t - a.t);
      return {
        x: lerp(a.x, b.x, f),
        y: lerp(a.y, b.y, f),
        z: lerp(a.z, b.z, f),
      };
    }
  }
  return points.at(-1); // Se il tempo è oltre l'ultimo punto
}

// Disegna gli assi XYZ
function drawAxes(len) {
  stroke(255, 0, 0); line(-len, 0, 0, len, 0, 0); // X rosso
  stroke(0, 255, 0); line(0, -len, 0, 0, len, 0); // Y verde
  stroke(0, 100, 255); line(0, 0, -len, 0, 0, len); // Z blu
}

// Disegna griglie XYZ
function drawGrids(size, step) {
  for (let i = -size; i <= size; i += step) {
    // XY plane
    line(-size, 0, i, size, 0, i);
    line(i, 0, -size, i, 0, size);
    // XZ plane
    line(-size, i, 0, size, i, 0);
    line(i, -size, 0, i, size, 0);
    // YZ plane
    line(0, -size, i, 0, size, i);
    line(0, i, -size, 0, i, size);
  }
}

