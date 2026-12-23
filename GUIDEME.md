# 🍳 Little Chef Adventures — Guide

An interactive, browser-based **cartoon cooking game** built with **HTML5, CSS3, JavaScript (ES modules), Phaser 3, Vite, jsPDF, LocalStorage and Lucide icons**.

Pick a chef (or design your own), choose one of **6 dishes**, cook it through **5 real mini-games**, serve one of **6 cartoon customers**, earn points and download a **PDF performance report**.

---

## ▶️ How to run (step by step)

### 1. Install Node.js (one time only)
Download the **LTS** version from https://nodejs.org and install it.
Check it works — open a terminal (VS Code → *Terminal → New Terminal*) and type:

```bash
node -v
npm -v
```

Both should print a version number (Node 18 or newer).

### 2. Open the project
Unzip the zip file, then in VS Code use **File → Open Folder…** and choose the `little-chef-adventures` folder (the one containing `package.json`).

### 3. Install the libraries (one time only)
```bash
npm install
```
This downloads Phaser, jsPDF, Lucide and Vite into a `node_modules` folder.

### 4. Start the game
```bash
npm run dev
```
Your browser opens automatically at **http://localhost:5173**. If it doesn't, open that address yourself.
Every time you save a file, the game reloads automatically.

> 📱 **Play on your phone:** keep `npm run dev` running, connect your phone to the same Wi-Fi, and open the **Network** address Vite prints in the terminal (e.g. `http://192.168.1.5:5173`).

### 5. Make the final version (for deployment)
```bash
npm run build      # creates the "dist" folder
npm run preview    # test the built version at http://localhost:4173
```

> ⚠️ Don't open `index.html` by double-clicking it — browsers block ES modules from `file://`. Always use `npm run dev` or `npm run preview`.

---

## 🌍 Where to deploy (all free)

The `dist` folder is a normal static website (HTML + JS), so it can be hosted anywhere. `vite.config.js` uses `base: './'`, so it works from any folder or sub-path.

| Option | Steps | Best for |
|---|---|---|
| **Netlify Drop** (easiest) | Run `npm run build` → go to https://app.netlify.com/drop → drag the **dist** folder onto the page. You get a link instantly. | Fastest way to share |
| **Vercel** (recommended) | Push the project to GitHub → https://vercel.com → *Add New Project* → import the repo → *Deploy*. The included `vercel.json` already tells Vercel to run `npm run build` and serve `dist`. | Auto-deploy on every push |
| **GitHub Pages** | Run `npm run build`, push the contents of **dist** to a `gh-pages` branch (or use the `peaceiris/actions-gh-pages` GitHub Action), then enable *Settings → Pages*. | Portfolio / university submission |
| **itch.io** | Zip the **contents** of `dist` (index.html at the top level) → itch.io → *Upload new project* → *Kind: HTML* → tick “This file will be played in the browser”. Set viewport to 1280 × 720. | Sharing as a game |
| **Netlify / Vercel CLI** | `npx netlify deploy --dir=dist --prod` or `npx vercel --prod` | From the terminal |

---

## 🎮 Game flow

| # | Screen | What happens |
|---|---|---|
| 01 | **Splash** | Title (stays still), two animated chefs, *Start Cooking*, *How to Play*, sound & fullscreen |
| 02 | **Choose a Chef** | Emma, Leo, Mia, Noah, Lily — or *Create Your Own* |
| 02b | **Make a Chef** | Name, skin, hair style, hair colour, eyes, outfit colour, extra item, *Random Look*. Saved in the browser |
| 03 | **Choose a Dish** | Pizza, Burger, Pasta, Pancakes, Cupcakes, **Biryani** |
| 04 | **Cooking** | 5 mini-games with live score, timer, step tracker and a talking chef |
| 05 | **Dish Complete** | Finished dish, score, 0–3 stars, grade |
| 06 | **Choose a Customer** | 6 customers. **Different every time:** new order and a random mood each visit. *New Customers* shuffles again |
| 07 | **Delivery** | Chef carries the dish, customer eats, reacts, happiness %, tip coins |
| 08 | **Report** | Score table, time, accuracy, customer review, good at / work on / tips, **Download PDF** |

### The 5 cooking steps

1. **Pick** – look at the recipe card (it hides after 7 seconds), then tap the right food on the shelves. Wrong food and looking again (eye button) cost points. 45 seconds.
2. **Chop** – the knife moves by itself; **tap / SPACE** when it is on a dotted line.
3. **Mix** – move the spoon in circles in the bowl; press **Done** when the bar is green.
4. **Cook**
   - Turn the knob (drag, **+ / −**, or arrow keys) until the thermometer is in the **green band**.
   - Press **Hold Heat** → the heat now stays steady (no more heat jumps). Press **Change Heat** to adjust again.
   - When the cooking bar turns **green**, the **Turn Off Heat** button appears. Press it before the food burns!
5. **Plate** – drag toppings onto the white circles (pizza, pasta, biryani) or tap the layers in order (burger, pancakes, cupcake).

### Customers are dynamic
Every time the customer screen opens:
- the 6 customers stand in a **new random order**,
- each one gets a **random mood** (for example *“Wants a pretty plate”* or *“Very hungry! Wants it cooked just right”*),
- a random customer is selected first.

The mood decides which score category that customer cares about today. Each customer still has a favourite dish (Sophie → Pancakes, Max → Burger, Olivia → Pasta, Jack → Pizza, Mia → Cupcakes, Ben → Biryani); serving it gives a bonus.

### Scoring (100 points)

| Category | Points | Measured by |
|---|---:|---|
| Ingredient Selection | 25 | correct picks − wrong picks − peeks |
| Food Preparation | 20 | chop accuracy − misses |
| Mixing | 15 | final meter position (perfect 75–92 %) |
| Temperature Management | 15 | % of time inside the target temperature band |
| Cooking Timing | 15 | doneness when taken out (perfect 80–100 %) |
| Food Presentation | 10 | topping placement accuracy / stacking mistakes |

Stars: ★ 40+, ★★ 65+, ★★★ 85+. Customer happiness = 70 % of your total score + 30 % of the category in the customer's **mood today** (+8 bonus for their favourite dish).

---

## 📁 Project structure

```
little-chef-adventures/
├── index.html              Entry page (key styles inline = no unstyled flash, fonts, loading spinner, rotate hint)
├── package.json            Libraries + npm scripts (dev / build / preview)
├── vite.config.js          Vite settings (base './' for easy deployment)
├── vercel.json             Ready-made Vercel settings
├── GUIDEME.md              This guide
├── public/
│   ├── favicon.svg
│   └── assets/             Optional folders for your own images/sounds
│       (characters, customers, dishes, ingredients, kitchen, backgrounds, sounds)
└── src/
    ├── main.js             Creates the Phaser game, registers scenes, unlocks audio
    ├── style.css           Full-screen responsive page + portrait hint (linked in index.html)
    ├── art/                ALL cartoon art, drawn in code (no image files needed)
    │   ├── draw.js           Canvas helpers (outlines, gradients, shapes)
    │   ├── CharacterArt.js   Chefs (any custom look) + animal customers, 6 expressions
    │   ├── FoodArt.js        39 ingredients, slices, burger/pancake layers, 6 dishes
    │   ├── KitchenArt.js     Kitchen/counter/dining backgrounds, oven, pans, knife, bowl, FX
    │   └── ArtFactory.js     Turns drawings into Phaser textures
    ├── scenes/
    │   ├── BootScene.js           Loading bar, builds icons + textures
    │   ├── SplashScene.js         01 Splash
    │   ├── CharacterScene.js      02 Character selection
    │   ├── CustomCharacterScene.js   Create your own chef
    │   ├── DishScene.js           03 Dish selection
    │   ├── CookingScene.js        04–05 Cooking host + evaluation
    │   ├── cooking/               The 5 mini-games
    │   │   ├── BaseStage.js  IngredientStage.js  ChopStage.js
    │   │   └── MixStage.js   CookStage.js        PlateStage.js
    │   ├── CustomerScene.js       06 Customer selection
    │   ├── DeliveryScene.js       07 Food delivery
    │   └── ResultScene.js         08 Final report
    ├── components/          Reusable UI
    │   ├── UIButton.js  BaseCard.js  CharacterCard.js  DishCard.js  CustomerCard.js
    │   ├── ChefSprite.js (animated character)  SpeechBubble.js  Modal.js  TopBar.js
    │   └── ScoreBoard.js  CookingTimer.js
    ├── systems/             Game logic
    │   ├── ScoringSystem.js   100-point scoring rules
    │   ├── CookingSystem.js   Tracks steps, time and scores during cooking
    │   ├── FeedbackSystem.js  Customer reactions, strengths, improvements, tips
    │   ├── ReportSystem.js    jsPDF report
    │   ├── StorageSystem.js   LocalStorage (coins, best scores, history, custom chef, sound)
    │   ├── SoundSystem.js     Web Audio sound effects + background music (no files)
    │   └── GameState.js       Current session (chef, dish, result, customer)
    ├── data/
    │   ├── characters.js      5 chefs + customisation options
    │   ├── dishes.js          5 recipes (ingredients, decoys, chop, mix, cook, plate)
    │   └── customers.js       6 customers (favourite dish, focus, reaction lines)
    └── utils/
        ├── constants.js       Size, colour palette, fonts, scene keys, score weights
        └── helpers.js         Maths, text styles, panels, transitions, effects
```

---

## 🛠️ Customising

- **Colours / fonts:** `src/utils/constants.js` (`COLORS`, `CSS`, `FONTS`) — the whole game follows them.
- **Add a dish:** add an object to `src/data/dishes.js`, then add its drawings in `src/art/FoodArt.js` (`drawDish`, `drawCookItem`) and a mix colour.
- **Change difficulty:** `MEMORIZE_TIME` / `TIME_LIMIT` (IngredientStage), `speed` (ChopStage), `PER_TURN` (MixStage), `baseTime` & heat jumps (CookStage), `SNAP` (PlateStage).
- **Change customer moods:** edit the `MOODS` list in `src/data/customers.js`.
- **Use real image or sound files:** put them in `public/assets/...`, load them in `BootScene.preload()` with `this.load.image(key, 'assets/...')` and use the same texture keys.

## ✅ Features checklist
5 predefined chefs · custom chef creator (saved) · 6 dishes · 5 interactive cooking mini-games · 100-point scoring · 6 customers with random moods every visit · Hold Heat / Turn Off Heat cooking controls · animated delivery & reactions · PDF report · LocalStorage progress · sound effects + music with mute · smooth tweens, particles and transitions · consistent warm colour palette · responsive (desktop, tablet, phone + fullscreen, touch & mouse & keyboard).

## ❓ Troubleshooting
- **`npm` is not recognized** → install Node.js and restart VS Code.
- **Blank page** → you opened `index.html` directly; use `npm run dev`.
- **No sound** → click/tap once (browsers block audio until you interact) and check the speaker button.
- **Fonts look plain offline** → Fredoka & Nunito load from Google Fonts; the game falls back to system fonts without internet.
- **Port 5173 busy** → Vite will pick the next free port; use the address shown in the terminal.

---

## 📝 What changed in this version (v3)
- Home page: removed the floating dishes; the title no longer moves. Chefs and their animations stay.
- No more “page without CSS” on first load: the main styles are now inside `index.html`, `style.css` is linked in the `<head>`, and a styled loading spinner shows until the game is ready.
- Cooking step: new **Hold Heat** button (keeps the heat steady once it is in the green band) and **Turn Off Heat** button (appears when the food is ready).
- Customer screen: removed the busy restaurant background; customers are now **dynamic** (random order + random mood each time, *New Customers* button).
- **6 dishes**: added Chicken **Biryani** (new art for rice, chicken, yogurt, spices, mint, fried onion and lemon).
- Simpler words everywhere (instructions, hints, customer lines, report).
- Report screen redesigned so text can never overlap; PDF report now has a proper striped score table.
- Added `vercel.json` for one-click Vercel deployment.
