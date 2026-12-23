/**
 * characters.js
 * ------------------------------------------------------------------
 * The five ready-made chef characters plus the options used by the
 * "Create Your Own Chef" screen.
 *
 * A character "look" is a small config object:
 *   { skin, hairStyle, hairColor, outfit, accessory, eyes }
 * The art system (src/art/CharacterArt.js) turns this config into a
 * cartoon drawing, so any combination of options just works.
 */

export const SKIN_TONES = ['#FFE3CC', '#F8C9A0', '#E8AE7E', '#C68A5C', '#9A6440', '#6E4428'];

export const HAIR_STYLES = [
    { id: 'short', label: 'Short' },
    { id: 'spiky', label: 'Spiky' },
    { id: 'curly', label: 'Curly' },
    { id: 'ponytail', label: 'Ponytail' },
    { id: 'buns', label: 'Buns' },
    { id: 'long', label: 'Long' }
];

export const HAIR_COLORS = ['#2B1B14', '#6B3E26', '#B5652E', '#F2C14E', '#D9622B', '#FF8FB8', '#6C7BFF'];

// Outfit = colour of the neckerchief, apron and trousers.
export const OUTFIT_COLORS = ['#E8553D', '#2FB3A3', '#FF8FA3', '#FFC93C', '#8E6CEF', '#4AA3F0'];

export const EYE_COLORS = ['#3B2416', '#2E6FB5', '#2E8B57', '#7A4A2A'];

export const ACCESSORIES = [
    { id: 'none', label: 'None' },
    { id: 'glasses', label: 'Glasses' },
    { id: 'bow', label: 'Hat Bow' },
    { id: 'freckles', label: 'Freckles' },
    { id: 'star', label: 'Star Badge' },
    { id: 'mustache', label: 'Mustache' }
];

// The five predefined chefs (names from the project description).
export const CHARACTERS = [
    {
        id: 'emma',
        name: 'Emma',
        title: 'The Pizza Whiz',
        personality: 'Fun and creative',
        description: 'Emma makes great pizza and loves fun toppings.',
        specialty: 'pizza',
        look: { skin: '#FFE3CC', hairStyle: 'ponytail', hairColor: '#D9622B', outfit: '#E8553D', accessory: 'freckles', eyes: '#2E8B57' }
    },
    {
        id: 'leo',
        name: 'Leo',
        title: 'The Grill Master',
        personality: 'Calm and careful',
        description: 'Leo stays calm at the grill and makes tasty burgers.',
        specialty: 'burger',
        look: { skin: '#E8AE7E', hairStyle: 'spiky', hairColor: '#6B3E26', outfit: '#2FB3A3', accessory: 'none', eyes: '#3B2416' }
    },
    {
        id: 'mia',
        name: 'Mia',
        title: 'The Sweet Baker',
        personality: 'Kind and artistic',
        description: 'Mia makes the prettiest cupcakes in town.',
        specialty: 'cupcakes',
        look: { skin: '#F8C9A0', hairStyle: 'buns', hairColor: '#2B1B14', outfit: '#FF8FA3', accessory: 'bow', eyes: '#3B2416' }
    },
    {
        id: 'noah',
        name: 'Noah',
        title: 'The Pasta Professor',
        personality: 'Smart and curious',
        description: 'Noah knows all about pasta and how long to cook it.',
        specialty: 'pasta',
        look: { skin: '#9A6440', hairStyle: 'curly', hairColor: '#2B1B14', outfit: '#FFC93C', accessory: 'glasses', eyes: '#3B2416' }
    },
    {
        id: 'lily',
        name: 'Lily',
        title: 'The Breakfast Star',
        personality: 'Happy and friendly',
        description: 'Lily makes soft pancakes and always smiles.',
        specialty: 'pancakes',
        look: { skin: '#F8C9A0', hairStyle: 'long', hairColor: '#F2C14E', outfit: '#8E6CEF', accessory: 'star', eyes: '#2E6FB5' }
    }
];

// Default look for a brand-new custom chef.
export const DEFAULT_CUSTOM_LOOK = {
    skin: SKIN_TONES[1], hairStyle: 'short', hairColor: HAIR_COLORS[1],
    outfit: OUTFIT_COLORS[0], accessory: 'none', eyes: EYE_COLORS[0]
};
