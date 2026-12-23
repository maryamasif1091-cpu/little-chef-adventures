/**
 * dishes.js
 * ------------------------------------------------------------------
 * Recipes for the six dishes. Every cooking mini-game reads its
 * settings from here, so adding a new dish = adding a new object
 * (plus its drawings in src/art/FoodArt.js).
 *
 *  ingredients : correct items the player must pick from the pantry
 *  decoys      : wrong items mixed into the pantry
 *  chop        : which ingredients get chopped, and cuts per item
 *  mix         : colours for the bowl (unmixed blobs → mixed colour)
 *  cook        : appliance, perfect temperature band and cook speed
 *  plate       : 'stack' (build in order) or 'scatter' (place toppings)
 */

// Human readable names for every ingredient id used in the game.
export const INGREDIENT_NAMES = {
    flour: 'Flour', water: 'Water', yeast: 'Yeast', tomatoSauce: 'Tomato Sauce', cheese: 'Cheese',
    mushroom: 'Mushroom', bellPepper: 'Bell Pepper', olive: 'Olives', basil: 'Basil',
    bun: 'Burger Bun', patty: 'Beef Patty', lettuce: 'Lettuce', tomato: 'Tomato', onion: 'Onion',
    spaghetti: 'Spaghetti', garlic: 'Garlic', oliveOil: 'Olive Oil', salt: 'Salt',
    egg: 'Eggs', milk: 'Milk', sugar: 'Sugar', butter: 'Butter', strawberry: 'Strawberry',
    banana: 'Banana', honey: 'Honey', cocoa: 'Cocoa', sprinkles: 'Sprinkles',
    fish: 'Fish', carrot: 'Carrot', broccoli: 'Broccoli', chili: 'Chili', lemon: 'Lemon',
    icecream: 'Ice Cream', corn: 'Corn',
    rice: 'Rice', chicken: 'Chicken', yogurt: 'Yogurt', spices: 'Spices', mint: 'Mint'
};

export const DISHES = [
    {
        id: 'pizza',
        name: 'Pizza',
        tagline: 'Cheesy veggie pizza',
        difficulty: 2, // 1 = easy, 2 = medium, 3 = hard
        color: 0xE8553D,
        prepTime: '3–4 min',
        ingredients: ['flour', 'water', 'yeast', 'tomatoSauce', 'cheese', 'bellPepper', 'mushroom'],
        decoys: ['fish', 'banana', 'icecream', 'honey', 'carrot', 'cocoa'],
        chop: { items: ['bellPepper', 'mushroom'], cuts: 4 },
        mix: { title: 'Mix the dough', blobs: ['#FFFFFF', '#A8DBFF', '#D9B47A'], mixed: '#F1D9A8' },
        cook: { appliance: 'oven', label: 'Bake', target: [200, 230], max: 300, baseTime: 11 },
        plate: {
            mode: 'scatter', base: 'base-pizza',
            items: ['top-pepper', 'top-pepper', 'top-pepper', 'top-mushroom', 'top-mushroom', 'top-mushroom'],
            spots: [[-62, -40], [58, -52], [0, 62], [-10, -2], [70, 22], [-66, 34]]
        },
        steps: [
            'Pick the pizza food.',
            'Cut the pepper and mushroom.',
            'Mix the dough.',
            'Bake at 200–230 °C.',
            'Put the toppings on.'
        ]
    },
    {
        id: 'burger',
        name: 'Burger',
        tagline: 'Juicy cheeseburger',
        difficulty: 2,
        color: 0xD9822B,
        prepTime: '3 min',
        ingredients: ['bun', 'patty', 'cheese', 'lettuce', 'tomato', 'onion', 'salt'],
        decoys: ['banana', 'strawberry', 'cocoa', 'icecream', 'spaghetti', 'honey'],
        chop: { items: ['tomato', 'onion'], cuts: 4 },
        mix: { title: 'Mix the meat', blobs: ['#E98A8A', '#F4E3F0', '#C9A27A'], mixed: '#D9787A' },
        cook: { appliance: 'grill', label: 'Grill', target: [170, 200], max: 260, baseTime: 10 },
        plate: {
            mode: 'stack', base: 'plate',
            items: ['layer-bunBottom', 'layer-patty', 'layer-cheese', 'layer-lettuce', 'layer-tomato', 'layer-bunTop']
        },
        steps: [
            'Pick the burger food.',
            'Cut the tomato and onion.',
            'Mix the meat.',
            'Grill at 170–200 °C.',
            'Build the burger in order.'
        ]
    },
    {
        id: 'pasta',
        name: 'Pasta',
        tagline: 'Spaghetti with tomato sauce',
        difficulty: 3,
        color: 0xF2B33D,
        prepTime: '4 min',
        ingredients: ['spaghetti', 'tomato', 'garlic', 'onion', 'oliveOil', 'basil', 'cheese'],
        decoys: ['banana', 'honey', 'sprinkles', 'icecream', 'corn', 'cocoa'],
        chop: { items: ['tomato', 'onion', 'garlic'], cuts: 4 },
        mix: { title: 'Stir the sauce', blobs: ['#E8553D', '#FFF4D6', '#D9C24A'], mixed: '#D9482F' },
        cook: { appliance: 'pot', label: 'Boil', target: [95, 110], max: 150, baseTime: 10 },
        plate: {
            mode: 'scatter', base: 'base-pasta',
            items: ['top-basil', 'top-basil', 'top-basil', 'top-parmesan', 'top-parmesan'],
            spots: [[-48, -36], [52, -30], [4, 54], [-6, -4], [62, 30]]
        },
        steps: [
            'Pick the pasta food.',
            'Cut tomato, onion and garlic.',
            'Stir the sauce.',
            'Boil at 95–110 °C.',
            'Add basil and cheese.'
        ]
    },
    {
        id: 'pancakes',
        name: 'Pancakes',
        tagline: 'Soft pancakes with honey',
        difficulty: 1,
        color: 0xF2C14E,
        prepTime: '3 min',
        ingredients: ['flour', 'egg', 'milk', 'sugar', 'butter', 'strawberry', 'banana', 'honey'],
        decoys: ['onion', 'garlic', 'fish', 'tomatoSauce', 'chili', 'broccoli'],
        chop: { items: ['strawberry', 'banana'], cuts: 3 },
        mix: { title: 'Mix the batter', blobs: ['#FFFFFF', '#FFD84A', '#FFF8EE'], mixed: '#F7DE9A' },
        cook: { appliance: 'pan', label: 'Fry', target: [160, 185], max: 240, baseTime: 9 },
        plate: {
            mode: 'stack', base: 'plate',
            items: ['layer-pancake', 'layer-pancake', 'layer-pancake', 'layer-butter', 'layer-honey', 'layer-berries']
        },
        steps: [
            'Pick the pancake food.',
            'Cut the fruit.',
            'Mix the batter.',
            'Fry at 160–185 °C.',
            'Stack the pancakes.'
        ]
    },
    {
        id: 'cupcakes',
        name: 'Cupcakes',
        tagline: 'Chocolate cupcake, pink cream',
        difficulty: 1,
        color: 0xFF8FA3,
        prepTime: '3 min',
        ingredients: ['flour', 'egg', 'sugar', 'butter', 'milk', 'cocoa', 'strawberry', 'sprinkles'],
        decoys: ['onion', 'cheese', 'fish', 'garlic', 'chili', 'corn'],
        chop: { items: ['butter', 'strawberry'], cuts: 3 },
        mix: { title: 'Mix the batter', blobs: ['#6B3E26', '#FFFFFF', '#FFD84A'], mixed: '#8A5234' },
        cook: { appliance: 'oven', label: 'Bake', target: [170, 190], max: 260, baseTime: 10 },
        plate: {
            mode: 'stack', base: 'plate',
            items: ['layer-cupBase', 'layer-frosting', 'layer-sprinkles', 'layer-cherry']
        },
        steps: [
            'Pick the cupcake food.',
            'Cut the butter and fruit.',
            'Mix the batter.',
            'Bake at 170–190 °C.',
            'Decorate the cupcake.'
        ]
    },
    {
        id: 'biryani',
        name: 'Biryani',
        tagline: 'Spicy chicken and rice',
        difficulty: 3,
        color: 0xF6B93B,
        prepTime: '4 min',
        ingredients: ['rice', 'chicken', 'onion', 'tomato', 'yogurt', 'spices', 'mint'],
        decoys: ['banana', 'honey', 'sprinkles', 'icecream', 'cocoa', 'strawberry'],
        chop: { items: ['onion', 'tomato'], cuts: 4 },
        mix: { title: 'Mix the chicken', blobs: ['#FFFFFF', '#E8833A', '#F2B48A'], mixed: '#E8A060' },
        cook: { appliance: 'pot', label: 'Cook', target: [95, 110], max: 150, baseTime: 11 },
        plate: {
            mode: 'scatter', base: 'base-biryani',
            items: ['top-friedOnion', 'top-friedOnion', 'top-mint', 'top-mint', 'top-lemon'],
            spots: [[-56, -30], [50, 40], [-10, 50], [40, -40], [70, -6]]
        },
        steps: [
            'Pick the biryani food.',
            'Cut the onion and tomato.',
            'Mix the chicken.',
            'Cook at 95–110 °C.',
            'Add onion, mint and lemon.'
        ]
    }
];

export const getDish = (id) => DISHES.find((d) => d.id === id);
