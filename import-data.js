// import-data.js — Run once: node import-data.js
// Reads visitor-data.js and imports all zones + lots into MariaDB
require('dotenv').config();
const mysql = require('mysql2/promise');
const fs    = require('fs');
const path  = require('path');
const vm    = require('vm');

async function run() {
  // ── Load visitor-data.js — replace const with var so vm captures them
  let code = fs.readFileSync(path.join(__dirname, 'visitor-data.js'), 'utf8');
  code = code.replace(/\bconst\s+(ZONES|LOTS_FREE)\s*=/g, 'var $1 =');
  const ctx  = {};
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  const ZONES     = ctx.ZONES;
  const LOTS_FREE = ctx.LOTS_FREE;

  if (!ZONES || !LOTS_FREE) {
    console.error('❌ Could not read ZONES or LOTS_FREE from visitor-data.js');
    process.exit(1);
  }

  console.log(`📦 Found ${ZONES.length} zones and ${LOTS_FREE.length} lots`);

  // ── Connect to MariaDB
  const db = await mysql.createConnection({
    host    : process.env.DB_HOST || 'localhost',
    user    : process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'afi_dashboard',
  });
  console.log('✅ Connected to MariaDB');

  // ── Clear existing data
  await db.execute('SET FOREIGN_KEY_CHECKS = 0');
  await db.execute('TRUNCATE TABLE lots');
  await db.execute('TRUNCATE TABLE zones');
  await db.execute('SET FOREIGN_KEY_CHECKS = 1');
  console.log('🧹 Tables cleared');

  // Coordinates map (from carte.html)
  const COORDS = {
    "Oueslatia":[35.856284,9.602175],"ARIANA AEROPORT":[36.84995915,10.210051414],
    "KALAAT EL ANDALOUS":[37.054826236,10.1076459655],"CHOUTRANA":[36.900075639393684,10.192438513488705],
    "EL AGBA":[36.785954533,10.07284133],"Sidi Achour Borj El Amri":[36.72240754,9.900159556],
    "SOUSSE I":[35.78293,10.66872],"SOUSSE II":[35.791285,10.661682],
    "ENNFIDHA II":[36.1084356105,10.3826564225],"JAMMEL":[35.633128681,10.734486167],
    "sejnane":[37.062625,9.232005],"GHEZALA":[37.075500542,9.5355409595],
    "MAHDIA Rte BOUMERDES":[35.494584391,11.018135421],"Utique":[37.067428489,10.002812351],
    "Bouficha 2":[36.287042,10.45755],"EL HANCHA":[35.128540705,10.737370044],
    "THYNA":[34.6632480005,10.697919241],"EL MAHRES":[34.511343942,10.458913796],
    "MENZEL CHEKIR":[34.9616855025,10.385851878],"Tataouine el khabta":[32.965344,10.479672],
    "Tejra Mednibe Tranche 1":[33.388148988752405,10.432752182151761],"Zriba 4 1 Tranche":[36.360963,10.199865],
    "Beni khalled Borj Ettoumi":[36.6298367295,10.622340469],"KASSERINE Extention":[35.210720869917985,8.766316809053187],
    "KASSERINE":[35.20761928299687,8.768764719554769],"KAIROUAN II":[35.698475361,10.115099638],
    "HAJEB LAAYOUN":[35.3891585095,9.556874338],"Jendouba El IRTIYEH":[36.568776926183155,8.794649920197159],
    "JENDOUBA":[36.474311418,8.764006578],"TABARKA 2":[36.9320314285,8.7530887185],
    "GOUBELAT":[36.53731878,9.666767528],"GAFOUR":[36.332437316,9.330016239],
    "MAKTHER":[35.851182,9.199026],"Bouarada II":[36.347310545,9.6582093725],
    "El Krib":[36.2763050605,9.1433385985],"El Kef Extension":[36.154295,8.710288],
    "El Kef Oued Errmal":[36.105628507,8.6273375045],"Jelma Sidi Bouzid":[35.235550954,9.392405937],
    "OM Laatham Sidi Bouzid":[35.111004971,9.399814746],"LASSOUDA":[35.105758,9.543495],
    "Sbitla":[35.2248462575,9.112179821],"Beja Bouteffaha":[36.736557331,9.208184291],
    "Korba":[36.582061751,10.8190418515],"Tozeur Kastilia":[33.95757436338735,8.18939764748751],
    "EL Golaa":[33.4946474325,9.0227928685],"Ras El Morj Monastir":[35.56780335615772,10.61601052422014],
    "Hstaftimi":[33.757856,9.014327],"Sbikha 2":[35.815844734,10.148426284],
    "Gabes I & II & III":[33.916558,10.071711],"BIR EL KASSAA 2":[36.731847,10.222439]
  };

  // ── Insert zones
  const zoneIdMap = {}; // original index → DB id
  for (let i = 0; i < ZONES.length; i++) {
    const z = ZONES[i];
    const coords = COORDS[z.name] || [null, null];
    const [result] = await db.execute(
      `INSERT INTO zones (name, region, lat, lng, price, port, port_km, is_dev)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [z.name, z.region || null, coords[0], coords[1],
       z.price || null, z.port || null, z.portKm || null, z.dev ? 1 : 0]
    );
    zoneIdMap[i] = result.insertId;
    process.stdout.write(`\r   Zones: ${i+1}/${ZONES.length}`);
  }
  console.log('\n✅ Zones imported');

  // ── Insert lots
  let lotCount = 0;
  for (const [zIdx, lotRef, surface] of LOTS_FREE) {
    const dbZoneId = zoneIdMap[zIdx];
    if (!dbZoneId) continue;
    await db.execute(
      `INSERT INTO lots (zone_id, lot_ref, surface_m2, status) VALUES (?, ?, ?, 'free')`,
      [dbZoneId, String(lotRef), surface]
    );
    lotCount++;
    if (lotCount % 50 === 0) process.stdout.write(`\r   Lots: ${lotCount}/${LOTS_FREE.length}`);
  }
  console.log(`\n✅ ${lotCount} lots imported`);

  await db.end();
  console.log('\n🎉 Import complete! Your MariaDB is ready.');
}

run().catch(err => {
  console.error('❌ Import failed:', err.message);
  process.exit(1);
});
