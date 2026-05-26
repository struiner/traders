/* ======================================================
   Ports of Call – Core Game Logic
   ====================================================== */

const Game = (() => {

  /* ---------- helpers ---------- */
  function haversineNM(lat1, lng1, lat2, lng2) {
    const R = 3440.065; // Earth radius in nautical miles
    const toRad = d => d * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function rand(min, max) { return Math.random() * (max - min) + min; }
  function randInt(min, max) { return Math.floor(rand(min, max + 1)); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function portById(id) { return PORTS.find(p => p.id === id); }
  function shipTypeById(id) { return SHIP_TYPES.find(s => s.id === id); }

  function formatMoney(n) {
    if (Math.abs(n) >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M';
    if (Math.abs(n) >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
    return '$' + n.toFixed(0);
  }

  function dateString(day) {
    const base = new Date(1995, 0, 1);
    base.setDate(base.getDate() + day);
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${base.getDate()} ${months[base.getMonth()]} ${base.getFullYear()}`;
  }

  /* ---------- distance cache ---------- */
  const distCache = {};
  function dist(a, b) {
    const key = a < b ? a + ':' + b : b + ':' + a;
    if (!distCache[key]) {
      const pa = portById(a), pb = portById(b);
      distCache[key] = haversineNM(pa.lat, pa.lng, pb.lat, pb.lng);
    }
    return distCache[key];
  }

  /* ---------- fuel model ---------- */
  function fuelPerDay(shipType, speed) {
    return shipType.baseFuelRate * Math.pow(speed / shipType.refSpeed, 3);
  }

  function travelDays(distNM, speed) {
    return distNM / (speed * 24);
  }

  function totalFuel(shipType, speed, distNM) {
    return fuelPerDay(shipType, speed) * travelDays(distNM, speed);
  }

  /* ---------- charter generation ---------- */
  function generateCharters(ship, portId) {
    const charters = [];
    const st = shipTypeById(ship.typeId);
    const otherPorts = PORTS.filter(p => p.id !== portId);
    const count = randInt(3, 6);
    const used = new Set();

    for (let i = 0; i < count; i++) {
      let dest;
      do { dest = pick(otherPorts); } while (used.has(dest.id));
      used.add(dest.id);

      const cargo = pick(CARGO_TYPES);
      const d = dist(portId, dest.id);
      const cargoAmt = Math.floor(rand(0.3, 1.0) * st.maxCargo);
      const payment = Math.round(cargo.baseRate * cargoAmt * (d / 1000) * rand(0.85, 1.25));
      const prepDays = randInt(1, 3);
      const deadline = Math.ceil(travelDays(d, st.minSpeed) * 1.3 + prepDays + 3);

      charters.push({
        id: Date.now() + '_' + i,
        destId: dest.id,
        destName: dest.name,
        cargoType: cargo,
        cargoAmount: cargoAmt,
        payment,
        prepDays,
        deadline,
        distance: Math.round(d),
      });
    }
    return charters;
  }

  /* ---------- voyage cost estimator ---------- */
  function voyageEstimate(ship, charter, speed) {
    const st = shipTypeById(ship.typeId);
    const d = charter.distance;
    const days = travelDays(d, speed);
    const fuel = totalFuel(st, speed, d);
    const fuelCost = fuel * portById(ship.portId).fuelPrice;
    const crewCost = st.crew * st.crewWage * (days + charter.prepDays);
    const maintCost = st.maintPerDay * (days + charter.prepDays);
    const totalCost = fuelCost + crewCost + maintCost;
    const profit = charter.payment - totalCost;
    return { days: Math.ceil(days), fuel: Math.ceil(fuel), fuelCost, crewCost, maintCost, totalCost, profit };
  }

  /* ---------- ranking ---------- */
  function getRank(wealth) {
    let rank = RANKS[0];
    for (const r of RANKS) {
      if (wealth >= r.minWealth) rank = r;
    }
    return rank;
  }

  /* ---------- game state ---------- */
  let state = null;

  function newGame(homePortId) {
    state = {
      homePort: homePortId,
      cash: STARTING_CASH,
      day: 0,
      ships: [],
      nextShipId: 1,
      log: [],
      totalEarnings: 0,
      totalExpenses: 0,
      voyagesCompleted: 0,
      gameOver: false,
      won: false,
    };
    addLog(`Started operations from ${portById(homePortId).name}.`);
    return state;
  }

  function getState() { return state; }

  function addLog(msg) {
    if (!state) return;
    state.log.unshift({ day: state.day, text: msg });
    if (state.log.length > 100) state.log.length = 100;
  }

  /* ---------- ship operations ---------- */
  function buyShip(typeId) {
    const st = shipTypeById(typeId);
    if (!st || state.cash < st.price) return false;
    state.cash -= st.price;
    state.totalExpenses += st.price;
    const ship = {
      id: state.nextShipId++,
      typeId,
      name: st.name + ' ' + romanNumeral(state.ships.filter(s => s.typeId === typeId).length + 1),
      portId: state.homePort,
      fuel: st.maxFuel,
      condition: 100,
      status: 'anchored', // anchored, preparing, sailing
      charter: null,
      speed: 0,
      voyageDay: 0,
      voyageTotalDays: 0,
      voyageFuelUsed: 0,
      pendingEvents: [],
    };
    state.ships.push(ship);
    addLog(`Purchased ${ship.name} for ${formatMoney(st.price)}.`);
    return ship;
  }

  function romanNumeral(n) {
    const vals = ['','I','II','III','IV','V','VI','VII','VIII','IX','X'];
    return n <= 10 ? vals[n] : String(n);
  }

  function sellShip(shipId) {
    const idx = state.ships.findIndex(s => s.id === shipId);
    if (idx === -1) return false;
    const ship = state.ships[idx];
    if (ship.status !== 'anchored') return false;
    const st = shipTypeById(ship.typeId);
    const value = Math.round(st.price * (ship.condition / 100) * 0.7);
    state.cash += value;
    state.totalEarnings += value;
    addLog(`Sold ${ship.name} for ${formatMoney(value)}.`);
    state.ships.splice(idx, 1);
    return value;
  }

  function refuelShip(shipId) {
    const ship = state.ships.find(s => s.id === shipId);
    if (!ship || ship.status !== 'anchored') return false;
    const st = shipTypeById(ship.typeId);
    const need = st.maxFuel - ship.fuel;
    if (need <= 0) return false;
    const port = portById(ship.portId);
    const cost = Math.round(need * port.fuelPrice);
    if (state.cash < cost) return false;
    state.cash -= cost;
    state.totalExpenses += cost;
    ship.fuel = st.maxFuel;
    addLog(`Refueled ${ship.name} at ${port.name}: ${formatMoney(cost)}.`);
    return cost;
  }

  function repairShip(shipId) {
    const ship = state.ships.find(s => s.id === shipId);
    if (!ship || ship.status !== 'anchored') return false;
    const dmg = 100 - ship.condition;
    if (dmg <= 0) return false;
    const st = shipTypeById(ship.typeId);
    const port = portById(ship.portId);
    const cost = Math.round(dmg * st.price * 0.002 * port.repairMod);
    if (state.cash < cost) return false;
    state.cash -= cost;
    state.totalExpenses += cost;
    ship.condition = 100;
    addLog(`Repaired ${ship.name} at ${port.name}: ${formatMoney(cost)}.`);
    return cost;
  }

  /* ---------- chartering ---------- */
  function acceptCharter(shipId, charter, speed) {
    const ship = state.ships.find(s => s.id === shipId);
    if (!ship || ship.status !== 'anchored') return false;
    const st = shipTypeById(ship.typeId);
    speed = clamp(speed, st.minSpeed, st.maxSpeed);

    const neededFuel = totalFuel(st, speed, charter.distance);
    if (ship.fuel < neededFuel * 0.95) return { error: 'Not enough fuel for this voyage.' };

    ship.status = 'preparing';
    ship.charter = { ...charter };
    ship.speed = speed;
    ship.voyageDay = 0;
    ship.voyageTotalDays = charter.prepDays + Math.ceil(travelDays(charter.distance, speed));
    ship.voyageFuelUsed = 0;
    ship.pendingEvents = [];

    // pre-roll events for the voyage (max 2 events per voyage)
    const sailDays = Math.ceil(travelDays(charter.distance, speed));
    const maxEvents = Math.min(2, Math.floor(sailDays / 7) + 1);
    for (let d = 1; d <= sailDays && ship.pendingEvents.length < maxEvents; d++) {
      if (Math.random() > 0.92) continue; // most days are uneventful
      const eligible = EVENTS.filter(e => Math.random() < e.probability * 0.4);
      if (eligible.length > 0) {
        const evt = eligible[Math.floor(Math.random() * eligible.length)];
        ship.pendingEvents.push({ day: charter.prepDays + d, event: evt, resolved: false });
      }
    }

    addLog(`${ship.name} accepted charter: ${charter.cargoAmount}t ${charter.cargoType.name} to ${charter.destName}.`);
    return true;
  }

  /* ---------- advance day ---------- */
  function advanceDay() {
    if (state.gameOver) return { events: [] };
    state.day++;
    const dayEvents = [];

    for (const ship of state.ships) {
      const st = shipTypeById(ship.typeId);

      if (ship.status === 'preparing') {
        ship.voyageDay++;
        // daily costs
        const crewCost = st.crew * st.crewWage;
        const maint = st.maintPerDay;
        state.cash -= (crewCost + maint);
        state.totalExpenses += (crewCost + maint);

        if (ship.voyageDay >= ship.charter.prepDays) {
          ship.status = 'sailing';
          addLog(`${ship.name} departed ${portById(ship.portId).name} for ${ship.charter.destName}.`);
        }
      } else if (ship.status === 'sailing') {
        ship.voyageDay++;

        // fuel & costs
        const dailyFuel = fuelPerDay(st, ship.speed);
        ship.fuel = Math.max(0, ship.fuel - dailyFuel);
        ship.voyageFuelUsed += dailyFuel;
        const crewCost = st.crew * st.crewWage;
        const maint = st.maintPerDay;
        state.cash -= (crewCost + maint);
        state.totalExpenses += (crewCost + maint);

        // check events
        const pending = ship.pendingEvents.find(e => e.day === ship.voyageDay && !e.resolved);
        if (pending) {
          dayEvents.push({ ship, eventData: pending });
        }

        // condition degrades slightly each day at sea
        ship.condition = Math.max(0, ship.condition - rand(0.05, 0.2));

        // arrival check
        const sailDays = ship.voyageTotalDays;
        if (ship.voyageDay >= sailDays) {
          // arrived
          const payment = ship.charter.payment;
          state.cash += payment;
          state.totalEarnings += payment;
          state.voyagesCompleted++;
          addLog(`${ship.name} arrived at ${ship.charter.destName}. Earned ${formatMoney(payment)}.`);

          ship.portId = ship.charter.destId;
          ship.status = 'anchored';
          ship.charter = null;
          ship.speed = 0;
          ship.voyageDay = 0;
          ship.voyageTotalDays = 0;
          ship.voyageFuelUsed = 0;
          ship.pendingEvents = [];
        }
      }
      // anchored ships: minimal costs
      else if (ship.status === 'anchored') {
        const maint = Math.round(st.maintPerDay * 0.2);
        state.cash -= maint;
        state.totalExpenses += maint;
      }
    }

    // check win / lose
    const wealth = getWealth();
    if (wealth >= WIN_THRESHOLD) {
      state.gameOver = true;
      state.won = true;
      addLog('Congratulations! You have become a Shipping Magnate!');
    }
    if (state.cash < -500000 && state.ships.every(s => s.status === 'anchored')) {
      // check if player can still recover
      const totalShipValue = state.ships.reduce((sum, s) => {
        return sum + Math.round(shipTypeById(s.typeId).price * (s.condition / 100) * 0.7);
      }, 0);
      if (state.cash + totalShipValue < 100000) {
        state.gameOver = true;
        state.won = false;
        addLog('You have gone bankrupt. Your shipping empire has collapsed.');
      }
    }

    return { events: dayEvents };
  }

  /* ---------- apply event choice ---------- */
  function applyEventChoice(ship, eventData, choiceIdx) {
    const option = eventData.event.options[choiceIdx];
    const effects = option.effects;
    const st = shipTypeById(ship.typeId);
    const results = [];

    if (effects.conditionDmg) {
      const dmg = rand(effects.conditionDmg[0], effects.conditionDmg[1]);
      ship.condition = Math.max(0, ship.condition - dmg);
      results.push(`Hull damage: ${Math.round(dmg)}%`);
    }
    if (effects.cargoLossPct) {
      const lossPct = rand(effects.cargoLossPct[0], effects.cargoLossPct[1]) / 100;
      if (lossPct > 0 && ship.charter) {
        const lost = Math.round(ship.charter.cargoAmount * lossPct);
        const lostValue = Math.round(ship.charter.payment * lossPct);
        ship.charter.payment -= lostValue;
        ship.charter.cargoAmount -= lost;
        results.push(`Cargo lost: ${lost}t (${formatMoney(lostValue)} deducted from payment)`);
      }
    }
    if (effects.daysMod) {
      const extraDays = Math.round(Math.abs(effects.daysMod) * (ship.voyageTotalDays - ship.charter.prepDays));
      if (effects.daysMod > 0) {
        ship.voyageTotalDays += extraDays;
        results.push(`Voyage delayed by ${extraDays} day(s)`);
      } else {
        ship.voyageTotalDays = Math.max(ship.voyageDay + 1, ship.voyageTotalDays - extraDays);
        results.push(`Voyage shortened by ${extraDays} day(s)`);
      }
    }
    if (effects.cashCost) {
      const cost = Math.round(rand(effects.cashCost[0], effects.cashCost[1]));
      state.cash -= cost;
      state.totalExpenses += cost;
      results.push(`Cost: ${formatMoney(cost)}`);
    }
    if (effects.cashGain) {
      const gain = Math.round(rand(effects.cashGain[0], effects.cashGain[1]));
      state.cash += gain;
      state.totalEarnings += gain;
      if (gain > 0) results.push(`Gained: ${formatMoney(gain)}`);
    }
    if (effects.fuelExtraPct) {
      const pct = rand(effects.fuelExtraPct[0], effects.fuelExtraPct[1]) / 100;
      const extra = st.maxFuel * pct;
      ship.fuel = Math.max(0, ship.fuel - extra);
      results.push(`Extra fuel consumed: ${Math.round(extra)}t`);
    }
    if (effects.fuelSavePct) {
      const pct = rand(effects.fuelSavePct[0], effects.fuelSavePct[1]) / 100;
      const saved = st.maxFuel * pct;
      ship.fuel = Math.min(st.maxFuel, ship.fuel + saved);
      results.push(`Fuel saved: ${Math.round(saved)}t`);
    }

    eventData.resolved = true;
    const resultText = results.length > 0 ? results.join('. ') + '.' : 'No significant impact.';
    addLog(`${ship.name}: ${eventData.event.title} – "${option.text}" → ${resultText}`);
    return resultText;
  }

  /* ---------- wealth ---------- */
  function getWealth() {
    if (!state) return 0;
    let w = state.cash;
    for (const ship of state.ships) {
      const st = shipTypeById(ship.typeId);
      w += Math.round(st.price * (ship.condition / 100) * 0.7);
    }
    return w;
  }

  /* ---------- public API ---------- */
  return {
    newGame, getState, addLog, buyShip, sellShip, refuelShip, repairShip,
    acceptCharter, advanceDay, applyEventChoice, getWealth, getRank,
    generateCharters, voyageEstimate, dist, portById, shipTypeById,
    formatMoney, dateString, fuelPerDay, travelDays, totalFuel, clamp,
  };

})();
