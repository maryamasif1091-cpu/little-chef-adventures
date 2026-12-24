 <div align="center">

# LITTLE CHEF ADVENTURES

### An Interactive Cooking Game Built for Creative Learning

<p>
  <img src="https://img.shields.io/badge/PHASER-3-2FB3A3?style=for-the-badge" alt="Phaser 3">
  <img src="https://img.shields.io/badge/VITE-6-646CFF?style=for-the-badge" alt="Vite">
  <img src="https://img.shields.io/badge/JAVASCRIPT-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
</p>

**Little Chef Adventures** is an interactive browser-based cooking game where players become virtual chefs, prepare delicious dishes, serve customers, and improve their cooking skills through engaging mini-games.

[Live Demo](https://little-chef-adventures.vercel.app/) | [GitHub Repository](https://github.com/maryamasif1091-cpu/little-chef-adventures)

</div>


## FEATURES

- **Interactive Cooking Gameplay:** Complete multiple cooking stages through mini-games.
- **Chef Customization:** Select a chef character and personalize its appearance and name.
- **Multiple Recipes:** Prepare six different dishes with unique ingredients and cooking requirements.
- **Ingredient Selection:** Choose the correct ingredients for each recipe.
- **Cooking Challenges:** Complete preparation, mixing, temperature, and timing activities.
- **Customer Interaction:** Serve customers and receive animated feedback.
- **Scoring and Rewards:** Earn points and coins based on cooking performance.
- **Progress Saving:** Save coins, best scores, cooking history, and chef settings using LocalStorage.
- **PDF Reports:** Generate and download cooking performance reports.
- **Sound Effects:** Enjoy audio feedback throughout the game.
- **Responsive Game Scaling:** Adapt the game canvas to different screen sizes.
  

## AVAILABLE DISHES

Players can prepare six different recipes:

| Dish | Difficulty | Cooking Method |
|---|---|---|
| Pizza | Medium | Baking |
| Burger | Medium | Grilling |
| Pasta | Hard | Boiling |
| Pancakes | Easy | Frying |
| Cupcakes | Easy | Baking |
| Biryani | Hard | Cooking |

Each dish includes its own ingredients, preparation requirements, cooking temperature, and presentation instructions.

## GAMEPLAY PROCESS

The game follows an interactive cooking journey:

1. **Start Adventure:** Enter the virtual kitchen.
2. **Choose Your Chef:** Select an available character or create a custom chef.
3. **Select a Recipe:** Choose one of the six available dishes.
4. **Collect Ingredients:** Select the correct ingredients from the pantry.
5. **Prepare Ingredients:** Complete the chopping challenges.
6. **Mix Ingredients:** Achieve the required mixing progress.
7. **Cook the Dish:** Manage temperature and cooking time.
8. **Present the Food:** Arrange the dish according to its recipe.
9. **Choose a Customer:** Select a customer to serve.
10. **Deliver the Dish:** Watch the customer's reaction and receive feedback.
11. **View Your Results:** Review your cooking score and download your PDF report.

## SCORING SYSTEM

Every completed cooking session is evaluated using a 100-point scoring system.

| Evaluation Category | Maximum Points |
|---|---:|
| Ingredient Selection | 25 |
| Food Preparation | 20 |
| Mixing | 15 |
| Temperature Management | 15 |
| Cooking Timing | 15 |
| Food Presentation | 10 |
| **Total** | **100** |

The final report includes category-wise performance, total score, accuracy, stars, cooking time, customer satisfaction, and improvement recommendations.

## TECHNOLOGIES USED

<div align="center">

<img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
<img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
<img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
<img src="https://img.shields.io/badge/Phaser_3-2FB3A3?style=for-the-badge" alt="Phaser 3">
<img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite">
<img src="https://img.shields.io/badge/jsPDF-DC3545?style=for-the-badge" alt="jsPDF">

</div>

### Frontend
- HTML5
- CSS3
- JavaScript (ES Modules)

### Game Development
- Phaser 3

### Development Tools
- Vite
- npm

### Libraries
- jsPDF
- Lucide Icons

### Browser Storage
- LocalStorage

## PROJECT STRUCTURE

```text
little-chef-adventures/
│
├── public/
│   ├── assets/
│   │   ├── backgrounds/
│   │   ├── characters/
│   │   ├── customers/
│   │   ├── dishes/
│   │   ├── ingredients/
│   │   ├── kitchen/
│   │   └── sounds/
│   │
│   └── favicon.svg
│
├── src/
│   ├── art/
│   ├── components/
│   ├── data/
│   ├── scenes/
│   │   └── cooking/
│   ├── systems/
│   ├── utils/
│   ├── main.js
│   └── style.css
│
├── index.html
├── vite.config.js
├── vercel.json
├── package.json
├── package-lock.json
├── README.md
└── GUIDEME.md
```

## INSTALLATION AND SETUP

Follow these steps to run the project locally.

### Prerequisites
- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/maryamasif1091-cpu/little-chef-adventures.git
```

### 2. Navigate to the Project Directory

```bash
cd little-chef-adventures
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open the local development URL provided by Vite in your browser.

### 5. Build for Production

```bash
npm run build
```

### 6. Preview Production Build

```bash
npm run preview
```

The production-ready files will be generated inside the `dist` directory.

## DEPLOYMENT

<div align="center">

<a href="https://little-chef-adventures.vercel.app/">
  <img src="https://img.shields.io/badge/LIVE_WEBSITE-Visit_Project-FF8A3D?style=for-the-badge" alt="Live Website">
</a>

<a href="https://github.com/maryamasif1091-cpu/little-chef-adventures">
  <img src="https://img.shields.io/badge/GITHUB-View_Repository-181717?style=for-the-badge&logo=github" alt="GitHub Repository">
</a>

</div>

## DATA MANAGEMENT

Little Chef Adventures uses browser LocalStorage to maintain player progress.

The game stores:

- Total earned coins.
- Best score for each dish.
- Recent cooking history.
- Custom chef information.
- Sound and music preferences.

Player progress is saved locally in the browser rather than through a remote database.
