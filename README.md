# Ports of Call

A browser-based maritime trading game inspired by the classic Amiga game by Rolf-Dieter Klein (1987).

Build your shipping empire by purchasing vessels, chartering cargo across the world's greatest harbors, and navigating events on the high seas. Balance speed against fuel economy, manage your fleet, and rise through the ranks to become a Shipping Magnate.

## How to Play

1. **Choose a Home Port** from 20 major harbor cities worldwide
2. **Buy your first ship** at the Ship Broker using your starting capital of $2M
3. **Find charter contracts** — each shows destination, cargo, and payment
4. **Set cruising speed** — faster means more fuel burn (cubic relationship), slower means more crew/maintenance costs
5. **Advance time** and manage events that occur during voyages
6. **Earn money**, buy more ships, and grow your fleet
7. **Win** by reaching $100M total wealth

## Features

- **20 real-world ports** with accurate distances (haversine calculation)
- **6 ship classes** from Coastal Trader to Supertanker
- **8 cargo types** with different pay rates
- **Speed/fuel economy tradeoff** — fuel consumption follows a cubic relationship with speed
- **Random event system** with 10 event types and player-choice dialogs
- **Ranking system** — progress from Deckhand to Shipping Magnate
- **Interactive world map** with continent outlines, port markers, and ship tracking
- **Clean HUD** showing date, cash, wealth, rank, and fleet status
- **Office view** with company overview, ranking progress, fleet status, and activity log

## Running Locally

No build step required — just serve the files with any HTTP server:

```bash
# Python
python3 -m http.server 8080

# Node.js
npx serve .

# Or simply open index.html in a browser
```

Then open `http://localhost:8080` in your browser.

## Project Structure

```
ports-of-call/
├── index.html          # Main HTML structure
├── css/
│   └── style.css       # All styling (dark maritime theme)
├── js/
│   ├── data.js         # Static game data (ports, ships, events, etc.)
│   ├── game.js         # Core game logic (state, calculations, fuel model)
│   ├── ui.js           # UI rendering, map drawing, interactions
│   └── main.js         # Entry point and event binding
└── README.md
```

## Game Mechanics

### Fuel Consumption
Fuel burn rate follows real-world physics: `fuelPerDay = baseFuelRate × (speed / referenceSpeed)³`

This creates a meaningful optimization problem — higher speed costs dramatically more fuel, but lower speed means more days of crew wages and maintenance.

### Charter Contracts
- Randomly generated based on ship capacity and available routes
- Payment scales with distance, cargo type, and amount
- Preparation days (1–3) before departure

### Events
During voyages, ships may encounter storms, pirates, mechanical failures, crew disputes, and more. Each event presents 2–3 options with different risk/reward tradeoffs.

### Ranking
| Rank | Wealth Required |
|------|----------------|
| Deckhand | $0 |
| Bosun | $600K |
| Third Mate | $1.8M |
| Second Mate | $4M |
| First Mate | $8M |
| Captain | $15M |
| Commodore | $30M |
| Admiral | $60M |
| Shipping Magnate | $100M (Victory!) |

## Tech Stack

Vanilla HTML, CSS, and JavaScript — no frameworks, no build tools, no dependencies.

## Credits

Inspired by *Ports of Call* (1987) by Rolf-Dieter Klein for the Commodore Amiga.
