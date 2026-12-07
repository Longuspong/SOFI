// Gibt alle Spieldaten der ARCs als JSON aus (für die Balancing-Tabelle, tools/werte-xlsx.py).
import { ALL_ARCS } from '../src/data';
import { DAMAGE_SCALE_PM } from '../src/data/frames';
console.log(JSON.stringify({ damageScalePm: DAMAGE_SCALE_PM, arcs: ALL_ARCS }));
