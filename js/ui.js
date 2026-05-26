/* ======================================================
   Ports of Call – UI Rendering & Interaction
   ====================================================== */

const UI = (() => {

  /* ---------- DOM refs ---------- */
  const $ = id => document.getElementById(id);

  /* ---------- map projection ---------- */
  let mapCanvas, mapCtx, mapW, mapH;
  const MAP_PADDING = 20;

  function latLngToXY(lat, lng) {
    const x = MAP_PADDING + ((lng + 180) / 360) * (mapW - MAP_PADDING * 2);
    const latRad = lat * Math.PI / 180;
    const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
    const yNorm = 0.5 - (mercN / (2 * Math.PI));
    const y = MAP_PADDING + yNorm * (mapH - MAP_PADDING * 2) * 1.35;
    return { x, y };
  }

  /* ---------- map rendering ---------- */
  function drawMap() {
    const state = Game.getState();
    if (!mapCanvas) return;
    const ctx = mapCtx;
    ctx.clearRect(0, 0, mapW, mapH);

    // ocean
    ctx.fillStyle = '#0a1e3d';
    ctx.fillRect(0, 0, mapW, mapH);

    // grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 0.5;
    for (let lng = -180; lng <= 180; lng += 30) {
      const { x } = latLngToXY(0, lng);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, mapH); ctx.stroke();
    }
    for (let lat = -60; lat <= 80; lat += 20) {
      const { y } = latLngToXY(lat, 0);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(mapW, y); ctx.stroke();
    }

    // continents
    for (const cont of CONTINENTS) {
      ctx.fillStyle = cont.color;
      ctx.beginPath();
      cont.points.forEach((p, i) => {
        const { x, y } = latLngToXY(p[0], p[1]);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
    }

    if (!state) return;

    // shipping routes (active voyages)
    for (const ship of state.ships) {
      if (ship.status === 'sailing' || ship.status === 'preparing') {
        const from = Game.portById(ship.portId);
        const to = Game.portById(ship.charter.destId);
        const p1 = latLngToXY(from.lat, from.lng);
        const p2 = latLngToXY(to.lat, to.lng);

        ctx.strokeStyle = 'rgba(42, 157, 143, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
        ctx.setLineDash([]);

        // ship position along route
        if (ship.status === 'sailing') {
          const sailDays = ship.voyageTotalDays - ship.charter.prepDays;
          const sailProgress = Math.min(1, (ship.voyageDay - ship.charter.prepDays) / sailDays);
          const sx = p1.x + (p2.x - p1.x) * sailProgress;
          const sy = p1.y + (p2.y - p1.y) * sailProgress;

          // ship icon
          ctx.fillStyle = '#2a9d8f';
          ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = '9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('▶', sx, sy + 3);
        }
      }
    }

    // ports
    for (const port of PORTS) {
      const { x, y } = latLngToXY(port.lat, port.lng);

      const shipsHere = state.ships.filter(s => s.portId === port.id && s.status === 'anchored');
      const isHome = port.id === state.homePort;

      // port dot
      ctx.beginPath();
      ctx.arc(x, y, isHome ? 5 : 3.5, 0, Math.PI * 2);
      if (isHome) {
        ctx.fillStyle = '#d4a574';
        ctx.fill();
        ctx.strokeStyle = '#f0d0a0';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (shipsHere.length > 0) {
        ctx.fillStyle = '#2a9d8f';
        ctx.fill();
        ctx.strokeStyle = '#5dd4c6';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(200,200,200,0.5)';
        ctx.fill();
      }

      // label
      ctx.fillStyle = isHome ? '#f0d0a0' : shipsHere.length > 0 ? '#aee8df' : 'rgba(200,200,200,0.4)';
      ctx.font = isHome ? 'bold 10px sans-serif' : '9px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(port.name, x + 7, y + 3);

      // ship count badge
      if (shipsHere.length > 0) {
        ctx.fillStyle = '#2a9d8f';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText(`⚓${shipsHere.length}`, x + 7, y + 14);
      }
    }
  }

  /* ---------- screens ---------- */
  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    $(id).classList.add('active');
  }

  /* ---------- title screen ---------- */
  function initTitle() {
    showScreen('title-screen');
  }

  /* ---------- port selection ---------- */
  function showPortSelection() {
    showScreen('port-select-screen');
    const grid = $('port-grid');
    grid.innerHTML = '';
    for (const port of PORTS) {
      const card = document.createElement('div');
      card.className = 'port-card';
      card.innerHTML = `
        <div class="port-card-name">${port.name}</div>
        <div class="port-card-country">${port.country}</div>
        <div class="port-card-info">Fuel: $${port.fuelPrice}/t</div>
      `;
      card.onclick = () => {
        Game.newGame(port.id);
        showGameScreen();
      };
      grid.appendChild(card);
    }
  }

  /* ---------- main game screen ---------- */
  function showGameScreen() {
    showScreen('game-screen');
    mapCanvas = $('game-map');
    mapCtx = mapCanvas.getContext('2d');
    resizeMap();
    updateHUD();
    drawMap();
    updatePortPanel();
  }

  function resizeMap() {
    const container = $('map-container');
    mapW = container.clientWidth;
    mapH = container.clientHeight;
    mapCanvas.width = mapW;
    mapCanvas.height = mapH;
    drawMap();
  }

  function updateHUD() {
    const state = Game.getState();
    if (!state) return;
    $('hud-date').textContent = Game.dateString(state.day);
    $('hud-cash').textContent = Game.formatMoney(state.cash);
    $('hud-wealth').textContent = Game.formatMoney(Game.getWealth());
    $('hud-rank').textContent = Game.getRank(Game.getWealth()).title;

    const shipsSailing = state.ships.filter(s => s.status === 'sailing').length;
    const shipsAnchored = state.ships.filter(s => s.status === 'anchored').length;
    const shipsPreparing = state.ships.filter(s => s.status === 'preparing').length;
    $('hud-ships').textContent = `${state.ships.length} (⚓${shipsAnchored} ⛵${shipsSailing + shipsPreparing})`;
  }

  /* ---------- port panel ---------- */
  function updatePortPanel() {
    const state = Game.getState();
    if (!state) return;
    const panel = $('port-panel');

    // group ships by port
    const portShips = {};
    for (const ship of state.ships) {
      if (ship.status === 'anchored') {
        if (!portShips[ship.portId]) portShips[ship.portId] = [];
        portShips[ship.portId].push(ship);
      }
    }

    // sailing ships
    const sailingShips = state.ships.filter(s => s.status === 'sailing' || s.status === 'preparing');

    let html = '';

    // ships in port
    for (const [portId, ships] of Object.entries(portShips)) {
      const port = Game.portById(portId);
      html += `<div class="port-section">
        <div class="port-section-header">${port.name} ${portId === state.homePort ? '🏠' : ''}</div>`;
      for (const ship of ships) {
        html += renderShipCard(ship, port);
      }
      html += `</div>`;
    }

    // ships at sea
    if (sailingShips.length > 0) {
      html += `<div class="port-section">
        <div class="port-section-header">Ships at Sea</div>`;
      for (const ship of sailingShips) {
        html += renderSailingShipCard(ship);
      }
      html += `</div>`;
    }

    if (state.ships.length === 0) {
      html = `<div class="empty-state">
        <p>You don't own any ships yet.</p>
        <p>Visit the <strong>Ship Broker</strong> to purchase your first vessel.</p>
      </div>`;
    }

    panel.innerHTML = html;

    // bind buttons
    panel.querySelectorAll('[data-action]').forEach(btn => {
      btn.onclick = () => {
        const action = btn.dataset.action;
        const shipId = parseInt(btn.dataset.shipId);
        handleShipAction(action, shipId);
      };
    });
  }

  function renderShipCard(ship, port) {
    const st = Game.shipTypeById(ship.typeId);
    const fuelPct = Math.round((ship.fuel / st.maxFuel) * 100);
    const condPct = Math.round(ship.condition);
    const fuelColor = fuelPct > 50 ? '#2a9d8f' : fuelPct > 25 ? '#e9c46a' : '#e63946';
    const condColor = condPct > 70 ? '#2a9d8f' : condPct > 40 ? '#e9c46a' : '#e63946';

    return `<div class="ship-card">
      <div class="ship-card-header">
        <span class="ship-name">${ship.name}</span>
        <span class="ship-class">${st.shipClass}</span>
      </div>
      <div class="ship-bars">
        <div class="bar-row">
          <span class="bar-label">Fuel</span>
          <div class="bar-track"><div class="bar-fill" style="width:${fuelPct}%;background:${fuelColor}"></div></div>
          <span class="bar-value">${Math.round(ship.fuel)}/${st.maxFuel}t</span>
        </div>
        <div class="bar-row">
          <span class="bar-label">Hull</span>
          <div class="bar-track"><div class="bar-fill" style="width:${condPct}%;background:${condColor}"></div></div>
          <span class="bar-value">${condPct}%</span>
        </div>
      </div>
      <div class="ship-stats">
        Cargo: ${st.maxCargo}t · Crew: ${st.crew} · Speed: ${st.minSpeed}-${st.maxSpeed}kn
      </div>
      <div class="ship-actions">
        <button class="btn btn-sm btn-primary" data-action="charter" data-ship-id="${ship.id}">Find Charter</button>
        <button class="btn btn-sm btn-secondary" data-action="refuel" data-ship-id="${ship.id}" ${fuelPct >= 100 ? 'disabled' : ''}>Refuel</button>
        <button class="btn btn-sm btn-secondary" data-action="repair" data-ship-id="${ship.id}" ${condPct >= 100 ? 'disabled' : ''}>Repair</button>
        <button class="btn btn-sm btn-danger" data-action="sell" data-ship-id="${ship.id}">Sell</button>
      </div>
    </div>`;
  }

  function renderSailingShipCard(ship) {
    const st = Game.shipTypeById(ship.typeId);
    const progress = Math.round((ship.voyageDay / ship.voyageTotalDays) * 100);
    const fuelPct = Math.round((ship.fuel / st.maxFuel) * 100);
    const statusText = ship.status === 'preparing' ? 'Loading cargo...' :
      `En route to ${ship.charter.destName}`;
    const daysLeft = ship.voyageTotalDays - ship.voyageDay;

    return `<div class="ship-card sailing">
      <div class="ship-card-header">
        <span class="ship-name">${ship.name}</span>
        <span class="ship-status">${statusText}</span>
      </div>
      <div class="ship-bars">
        <div class="bar-row">
          <span class="bar-label">Voyage</span>
          <div class="bar-track"><div class="bar-fill" style="width:${progress}%;background:#2a9d8f"></div></div>
          <span class="bar-value">${daysLeft}d left</span>
        </div>
        <div class="bar-row">
          <span class="bar-label">Fuel</span>
          <div class="bar-track"><div class="bar-fill" style="width:${fuelPct}%;background:${fuelPct > 25 ? '#2a9d8f' : '#e63946'}"></div></div>
          <span class="bar-value">${Math.round(ship.fuel)}t</span>
        </div>
      </div>
      <div class="ship-stats">
        Speed: ${ship.speed}kn · Cargo: ${ship.charter.cargoAmount}t ${ship.charter.cargoType.name}
        · Payment: ${Game.formatMoney(ship.charter.payment)}
      </div>
    </div>`;
  }

  /* ---------- ship actions ---------- */
  function handleShipAction(action, shipId) {
    const state = Game.getState();
    const ship = state.ships.find(s => s.id === shipId);
    if (!ship) return;

    switch (action) {
      case 'refuel': {
        const cost = Game.refuelShip(shipId);
        if (cost === false) {
          showNotification('Cannot refuel. Check your funds.', 'error');
        } else {
          showNotification(`Refueled for ${Game.formatMoney(cost)}.`, 'success');
        }
        break;
      }
      case 'repair': {
        const cost = Game.repairShip(shipId);
        if (cost === false) {
          showNotification('Cannot repair. Check your funds.', 'error');
        } else {
          showNotification(`Repaired for ${Game.formatMoney(cost)}.`, 'success');
        }
        break;
      }
      case 'sell': {
        showDialog(
          'Sell Ship',
          `Are you sure you want to sell <strong>${ship.name}</strong>?<br>
           Estimated value: <strong>${Game.formatMoney(Math.round(Game.shipTypeById(ship.typeId).price * (ship.condition / 100) * 0.7))}</strong>`,
          [
            { text: 'Sell', class: 'btn-danger', action: () => {
              const v = Game.sellShip(shipId);
              if (v) showNotification(`Sold for ${Game.formatMoney(v)}.`, 'success');
              updateAll();
            }},
            { text: 'Cancel', class: 'btn-secondary' },
          ]
        );
        return; // don't updateAll yet
      }
      case 'charter': {
        showCharterScreen(ship);
        return;
      }
    }
    updateAll();
  }

  /* ---------- charter screen ---------- */
  function showCharterScreen(ship) {
    const charters = Game.generateCharters(ship, ship.portId);
    const modal = $('modal-overlay');
    const content = $('modal-content');

    let html = `<div class="modal-header">
      <h2>Available Charters for ${ship.name}</h2>
      <button class="modal-close" onclick="UI.closeModal()">&times;</button>
    </div>
    <div class="charter-list">`;

    for (const ch of charters) {
      html += `<div class="charter-card" data-charter-id="${ch.id}">
        <div class="charter-header">
          <span class="charter-dest">${ch.destName}</span>
          <span class="charter-pay">${Game.formatMoney(ch.payment)}</span>
        </div>
        <div class="charter-details">
          <span>${ch.cargoType.icon || ''} ${ch.cargoAmount}t ${ch.cargoType.name}</span>
          <span>${ch.distance} nm</span>
          <span>Prep: ${ch.prepDays}d</span>
        </div>
        <button class="btn btn-primary btn-sm" onclick="UI.selectCharter(${ship.id}, '${ch.id}')">Select</button>
      </div>`;
    }

    html += `</div>`;
    content.innerHTML = html;
    modal.classList.add('active');

    // store charters for reference
    UI._currentCharters = charters;
    UI._currentShip = ship;
  }

  function selectCharter(shipId, charterId) {
    const state = Game.getState();
    const ship = state.ships.find(s => s.id === shipId);
    const charter = UI._currentCharters.find(c => c.id === charterId);
    if (!ship || !charter) return;

    const st = Game.shipTypeById(ship.typeId);
    const content = $('modal-content');

    let html = `<div class="modal-header">
      <h2>Charter Configuration</h2>
      <button class="modal-close" onclick="UI.closeModal()">&times;</button>
    </div>
    <div class="charter-config">
      <div class="charter-summary">
        <div><strong>${ship.name}</strong> → <strong>${charter.destName}</strong></div>
        <div>${charter.cargoAmount}t ${charter.cargoType.name} · ${charter.distance} nm</div>
        <div>Payment: <strong>${Game.formatMoney(charter.payment)}</strong></div>
      </div>
      <div class="speed-control">
        <label>Cruising Speed: <span id="speed-display">${st.refSpeed}</span> knots</label>
        <input type="range" id="speed-slider" min="${st.minSpeed}" max="${st.maxSpeed}" value="${st.refSpeed}" step="1">
        <div class="speed-labels">
          <span>Slow (${st.minSpeed}kn)</span>
          <span>Fast (${st.maxSpeed}kn)</span>
        </div>
      </div>
      <div id="voyage-estimate" class="voyage-estimate"></div>
      <div class="charter-actions">
        <button class="btn btn-primary" id="accept-charter-btn">Accept Charter</button>
        <button class="btn btn-secondary" onclick="UI.showCharterScreen(UI._currentShip)">Back</button>
      </div>
    </div>`;

    content.innerHTML = html;

    const slider = $('speed-slider');
    const updateEstimate = () => {
      const speed = parseInt(slider.value);
      $('speed-display').textContent = speed;
      const est = Game.voyageEstimate(ship, charter, speed);
      const estDiv = $('voyage-estimate');

      const fuelNeeded = est.fuel;
      const hasEnoughFuel = ship.fuel >= fuelNeeded * 0.95;

      estDiv.innerHTML = `
        <div class="est-row"><span>Travel time:</span><span>${est.days} days (+ ${charter.prepDays}d prep)</span></div>
        <div class="est-row"><span>Fuel needed:</span><span class="${!hasEnoughFuel ? 'text-danger' : ''}">${est.fuel}t / ${Math.round(ship.fuel)}t available</span></div>
        <div class="est-row"><span>Fuel cost:</span><span>${Game.formatMoney(est.fuelCost)}</span></div>
        <div class="est-row"><span>Crew cost:</span><span>${Game.formatMoney(est.crewCost)}</span></div>
        <div class="est-row"><span>Maintenance:</span><span>${Game.formatMoney(est.maintCost)}</span></div>
        <div class="est-row est-total"><span>Total expenses:</span><span>${Game.formatMoney(est.totalCost)}</span></div>
        <div class="est-row est-profit ${est.profit >= 0 ? 'profit-positive' : 'profit-negative'}">
          <span>Estimated profit:</span><span>${Game.formatMoney(est.profit)}</span>
        </div>
        ${!hasEnoughFuel ? '<div class="est-warning">⚠ Not enough fuel! Refuel before departing.</div>' : ''}
      `;

      $('accept-charter-btn').disabled = !hasEnoughFuel;
    };

    slider.oninput = updateEstimate;
    updateEstimate();

    $('accept-charter-btn').onclick = () => {
      const speed = parseInt(slider.value);
      const result = Game.acceptCharter(ship.id, charter, speed);
      if (result === true) {
        closeModal();
        showNotification(`${ship.name} is preparing for departure!`, 'success');
        updateAll();
      } else if (result && result.error) {
        showNotification(result.error, 'error');
      }
    };
  }

  /* ---------- ship broker ---------- */
  function showBroker() {
    const state = Game.getState();
    const modal = $('modal-overlay');
    const content = $('modal-content');

    let html = `<div class="modal-header">
      <h2>Ship Broker</h2>
      <button class="modal-close" onclick="UI.closeModal()">&times;</button>
    </div>
    <div class="broker-section">
      <h3>Ships for Sale</h3>
      <div class="broker-list">`;

    for (const st of SHIP_TYPES) {
      const canAfford = state.cash >= st.price;
      html += `<div class="broker-card ${!canAfford ? 'unaffordable' : ''}">
        <div class="broker-card-header">
          <span class="broker-ship-name">${st.name}</span>
          <span class="broker-ship-price">${Game.formatMoney(st.price)}</span>
        </div>
        <div class="broker-ship-class">${st.shipClass} class</div>
        <div class="broker-ship-desc">${st.description}</div>
        <div class="broker-stats">
          <div><strong>Cargo:</strong> ${st.maxCargo.toLocaleString()}t</div>
          <div><strong>Fuel:</strong> ${st.maxFuel.toLocaleString()}t</div>
          <div><strong>Speed:</strong> ${st.minSpeed}-${st.maxSpeed} kn</div>
          <div><strong>Crew:</strong> ${st.crew}</div>
          <div><strong>Daily wages:</strong> ${Game.formatMoney(st.crew * st.crewWage)}</div>
          <div><strong>Maintenance:</strong> ${Game.formatMoney(st.maintPerDay)}/day</div>
        </div>
        <button class="btn btn-primary" ${!canAfford ? 'disabled' : ''} onclick="UI.buyShip('${st.id}')">
          ${canAfford ? 'Purchase' : 'Insufficient Funds'}
        </button>
      </div>`;
    }

    html += `</div></div>`;
    content.innerHTML = html;
    modal.classList.add('active');
  }

  function doBuyShip(typeId) {
    const st = Game.shipTypeById(typeId);
    showDialog(
      'Confirm Purchase',
      `Purchase a <strong>${st.name}</strong> for <strong>${Game.formatMoney(st.price)}</strong>?<br>
       The ship will be delivered to your home port (${Game.portById(Game.getState().homePort).name}).`,
      [
        { text: 'Buy', class: 'btn-primary', action: () => {
          const ship = Game.buyShip(typeId);
          if (ship) {
            showNotification(`${ship.name} purchased and delivered to ${Game.portById(Game.getState().homePort).name}!`, 'success');
            closeModal();
            updateAll();
          }
        }},
        { text: 'Cancel', class: 'btn-secondary' },
      ]
    );
  }

  /* ---------- office ---------- */
  function showOffice() {
    const state = Game.getState();
    const modal = $('modal-overlay');
    const content = $('modal-content');
    const wealth = Game.getWealth();
    const rank = Game.getRank(wealth);
    const nextRank = RANKS.find(r => r.minWealth > wealth);

    let html = `<div class="modal-header">
      <h2>Office</h2>
      <button class="modal-close" onclick="UI.closeModal()">&times;</button>
    </div>
    <div class="office-content">
      <div class="office-section">
        <h3>Company Overview</h3>
        <div class="office-stats">
          <div class="stat-card">
            <div class="stat-label">Cash on Hand</div>
            <div class="stat-value">${Game.formatMoney(state.cash)}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Total Wealth</div>
            <div class="stat-value">${Game.formatMoney(wealth)}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Rank</div>
            <div class="stat-value rank-value">${rank.title}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Voyages Completed</div>
            <div class="stat-value">${state.voyagesCompleted}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Total Earnings</div>
            <div class="stat-value">${Game.formatMoney(state.totalEarnings)}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Total Expenses</div>
            <div class="stat-value">${Game.formatMoney(state.totalExpenses)}</div>
          </div>
        </div>
      </div>

      ${nextRank ? `<div class="office-section">
        <h3>Ranking Progress</h3>
        <div class="rank-progress">
          <div class="rank-bar-label">${rank.title} → ${nextRank.title}</div>
          <div class="bar-track bar-track-lg">
            <div class="bar-fill" style="width:${Math.min(100, ((wealth - rank.minWealth) / (nextRank.minWealth - rank.minWealth)) * 100)}%;background:#d4a574"></div>
          </div>
          <div class="rank-bar-label">${Game.formatMoney(wealth)} / ${Game.formatMoney(nextRank.minWealth)}</div>
        </div>
      </div>` : '<div class="office-section"><h3>🎉 Maximum Rank Achieved!</h3></div>'}

      <div class="office-section">
        <h3>Fleet</h3>
        <div class="fleet-list">`;

    if (state.ships.length === 0) {
      html += '<p class="empty-text">No ships in fleet.</p>';
    }
    for (const ship of state.ships) {
      const st = Game.shipTypeById(ship.typeId);
      const value = Math.round(st.price * (ship.condition / 100) * 0.7);
      html += `<div class="fleet-row">
        <span class="fleet-ship-name">${ship.name}</span>
        <span class="fleet-ship-status ${ship.status}">${ship.status === 'anchored' ? '⚓ ' + Game.portById(ship.portId).name :
          ship.status === 'preparing' ? '📦 Loading at ' + Game.portById(ship.portId).name :
          '⛵ → ' + ship.charter.destName}</span>
        <span class="fleet-ship-value">${Game.formatMoney(value)}</span>
      </div>`;
    }

    html += `</div></div>

      <div class="office-section">
        <h3>Recent Log</h3>
        <div class="log-list">`;
    for (const entry of state.log.slice(0, 20)) {
      html += `<div class="log-entry"><span class="log-day">Day ${entry.day}</span> ${entry.text}</div>`;
    }
    html += `</div></div></div>`;

    content.innerHTML = html;
    modal.classList.add('active');
  }

  /* ---------- advance day ---------- */
  let isAdvancing = false;

  function doAdvanceDay() {
    if (isAdvancing) return;
    const state = Game.getState();
    if (state.gameOver) {
      showGameOverDialog();
      return;
    }

    const result = Game.advanceDay();

    if (result.events.length > 0) {
      processEventQueue(result.events, 0);
    } else {
      updateAll();
    }
  }

  function doAdvanceWeek() {
    if (isAdvancing) return;
    isAdvancing = true;
    let i = 0;
    const eventQueue = [];

    const step = () => {
      if (i >= 7) {
        isAdvancing = false;
        if (eventQueue.length > 0) {
          processEventQueue(eventQueue, 0);
        } else {
          updateAll();
        }
        return;
      }
      const state = Game.getState();
      if (state.gameOver) {
        isAdvancing = false;
        updateAll();
        showGameOverDialog();
        return;
      }
      const result = Game.advanceDay();
      eventQueue.push(...result.events);
      i++;
      updateAll();
      requestAnimationFrame(step);
    };
    step();
  }

  function processEventQueue(events, idx) {
    if (idx >= events.length) {
      updateAll();
      return;
    }
    const { ship, eventData } = events[idx];
    showEventDialog(ship, eventData, () => {
      processEventQueue(events, idx + 1);
    });
  }

  /* ---------- event dialog ---------- */
  function showEventDialog(ship, eventData, callback) {
    const evt = eventData.event;
    const dialog = $('dialog-overlay');
    const content = $('dialog-content');

    let html = `<div class="dialog-header">
      <div class="dialog-icon">⚠</div>
      <h2>${evt.title}</h2>
    </div>
    <div class="dialog-ship">Ship: <strong>${ship.name}</strong></div>
    <div class="dialog-body">
      <p>${evt.description}</p>
    </div>
    <div class="dialog-options">`;

    evt.options.forEach((opt, i) => {
      html += `<button class="btn btn-dialog" data-choice="${i}">${opt.text}</button>`;
    });

    html += `</div>
    <div id="dialog-result" class="dialog-result"></div>`;

    content.innerHTML = html;
    dialog.classList.add('active');

    content.querySelectorAll('[data-choice]').forEach(btn => {
      btn.onclick = () => {
        const choiceIdx = parseInt(btn.dataset.choice);
        const resultText = Game.applyEventChoice(ship, eventData, choiceIdx);

        // disable all buttons
        content.querySelectorAll('[data-choice]').forEach(b => b.disabled = true);
        btn.classList.add('selected');

        $('dialog-result').innerHTML = `<div class="result-text">${resultText}</div>
          <button class="btn btn-primary" id="dialog-continue">Continue</button>`;

        $('dialog-continue').onclick = () => {
          dialog.classList.remove('active');
          updateAll();
          if (callback) callback();
        };
      };
    });
  }

  /* ---------- generic dialog ---------- */
  function showDialog(title, message, buttons) {
    const dialog = $('dialog-overlay');
    const content = $('dialog-content');

    let html = `<div class="dialog-header"><h2>${title}</h2></div>
      <div class="dialog-body"><p>${message}</p></div>
      <div class="dialog-options">`;

    buttons.forEach((btn, i) => {
      html += `<button class="btn ${btn.class || 'btn-primary'}" data-btn-idx="${i}">${btn.text}</button>`;
    });
    html += `</div>`;

    content.innerHTML = html;
    dialog.classList.add('active');

    content.querySelectorAll('[data-btn-idx]').forEach(el => {
      el.onclick = () => {
        dialog.classList.remove('active');
        const idx = parseInt(el.dataset.btnIdx);
        if (buttons[idx].action) buttons[idx].action();
      };
    });
  }

  /* ---------- game over ---------- */
  function showGameOverDialog() {
    const state = Game.getState();
    const title = state.won ? '🎉 Victory!' : '💸 Bankruptcy';
    const msg = state.won
      ? `Congratulations! You have built a shipping empire worth over ${Game.formatMoney(WIN_THRESHOLD)} and earned the title of <strong>Shipping Magnate</strong>!<br><br>
         Voyages completed: ${state.voyagesCompleted}<br>
         Total earnings: ${Game.formatMoney(state.totalEarnings)}<br>
         Days played: ${state.day}`
      : `Your shipping company has gone bankrupt after ${state.day} days.<br><br>
         Voyages completed: ${state.voyagesCompleted}<br>
         Final wealth: ${Game.formatMoney(Game.getWealth())}`;

    showDialog(title, msg, [
      { text: 'New Game', class: 'btn-primary', action: () => showPortSelection() },
    ]);
  }

  /* ---------- notifications ---------- */
  function showNotification(msg, type = 'info') {
    const container = $('notifications');
    const el = document.createElement('div');
    el.className = `notification notification-${type}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.classList.add('show'), 10);
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, 3000);
  }

  /* ---------- modal helpers ---------- */
  function closeModal() {
    $('modal-overlay').classList.remove('active');
  }

  /* ---------- update everything ---------- */
  function updateAll() {
    updateHUD();
    drawMap();
    updatePortPanel();
  }

  /* ---------- public API ---------- */
  return {
    initTitle, showPortSelection, showGameScreen, showBroker, showOffice,
    doAdvanceDay, doAdvanceWeek, closeModal, updateAll, resizeMap,
    buyShip: doBuyShip, selectCharter, showCharterScreen, drawMap,
    _currentCharters: null, _currentShip: null,
  };

})();
