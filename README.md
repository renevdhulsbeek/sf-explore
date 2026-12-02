# Harbor Summit · Agenda Schedule Test

An iOS-style event app prototype (Liquid Glass look: inset grouped lists, floating tab bar, sheets, light/dark mode) for a fictional conference, Harbor Summit '26. Five tabs: My Event, Program, Agentforce (simulated assistant), Planner and Map. All data is sample data, and state is kept in `localStorage`.

Originally a single self-contained HTML file from the Claude artifact `GN7NSU1eYHbTkArMxCSKbK`, now split into separate files. There's no build step and there are no dependencies.

## Run

Serve the folder with any static server, then open http://localhost:8000:

```bash
python3 -m http.server 8000
```

Opening `index.html` directly from disk should work too (it uses only plain scripts and relative paths), but a local server is what's been tested.

## Structure

```
index.html            page shell: markup, plus links to every stylesheet and script in order
css/
  01-tokens-base.css        colour/type tokens (light + dark), reset
  02-core-components.css    nav bar, lists, cards, buttons, chips, tab bar, Agentforce, sticky headers
  03-map-sheets-detail.css  map, sheets, alerts, toasts, session detail pages
  04-motion-controls.css    motion tokens, segmented control, onboarding, chips, day headers
  05-home-planner.css       Home timeline, Planner, agenda schedule test variant
  06-program-filters.css    Program cards, type badges, filters, spacing system
  07-toggles-nav-astro.css  toggle buttons, five-tab navigation, Agent Astro
  08-toasts-filters-v2.css  toast stack v2, filters v2 / full-screen filters
  09-planner-v2.css         Planner day title, time grid and schedule list (latest round)
js/
  01-data-state.js     build flags, sample event data, saved state (localStorage)
  02-format-icons.js   time formatting, escaping, icon set
  03-model.js          derived data: sessions, conflicts, walking times
  04-actions.js        attend / favorite / waitlist actions
  05-components.js     session card, badges, notifications
  06-views-home-map.js map, event hub, onboarding, My Event (Home)
  07-views-explore.js  Program: recommended, sessions, demos, speakers, sponsors
  08-agentforce.js     simulated Agentforce assistant, search, keyboard handling
  09-views-planner.js  Planner timeline and schedule
  10-detail-pages.js   session/speaker/demo detail pages, navigation stack
  11-sheets.js         sheets and their gestures
  12-alerts-toasts.js  alerts, context menus, toasts, push
  13-render.js         render loop, tab bar minimise, section snapping
  14-events.js         event handlers, gestures, transitions, scroll behaviour
  15-filters.js        filters v2, full-screen filters, section/day jump menus
  16-astro-sprites.js  Agent Astro sprite animation
  17-astro-3d.js       Agent Astro 3D (WebGL) and look-at-finger
  18-boot.js           startup: restores state, first render (must load last)
assets/
  astro-*.webp         Agent Astro mascot poses and sprite sheet
```

### Order matters

- **CSS**: the stylesheets are a running design log. Later rules intentionally override earlier ones, so keep the `<link>` order in `index.html`. New overrides go at the end of the relevant file, or in a new file after the existing ones.
- **JS**: these are plain (non-module) scripts that share one global scope. Each file can use what earlier files declare. `18-boot.js` calls `render()`, so it has to stay last, after every function exists.
