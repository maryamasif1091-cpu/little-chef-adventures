/**
 * customers.js
 * ------------------------------------------------------------------
 * Six cartoon customers (names from the project description).
 * Each customer is a cute animal with:
 *   favorite – the dish they love (gives a bonus)
 *   lines    – what they say for each result (excellent / good / okay / poor)
 *
 * MOODS make the game different every time: when the customer screen
 * opens, every customer gets a random mood. The mood decides which
 * part of your cooking they care about most today.
 */

export const CUSTOMERS = [
    {
        id: 'sophie', name: 'Sophie', species: 'bunny',
        fur: '#FFFFFF', accent: '#FFB8C8', shirt: '#FF8FA3',
        favorite: 'pancakes',
        personality: 'Sweet and kind',
        lines: {
            excellent: 'Wow! It looks great and tastes great!',
            good: 'Yummy! Thank you so much!',
            okay: 'It is nice. It can be better.',
            poor: 'Hmm... this is not very good.'
        }
    },
    {
        id: 'max', name: 'Max', species: 'bear',
        fur: '#A9714B', accent: '#E3C3A0', shirt: '#2FB3A3',
        favorite: 'burger',
        personality: 'Big and hungry',
        lines: {
            excellent: 'Super yummy! Best food ever!',
            good: 'Very tasty. Good job!',
            okay: 'Not bad. It can be better.',
            poor: 'Oh no, I did not like it much.'
        }
    },
    {
        id: 'olivia', name: 'Olivia', species: 'cat',
        fur: '#B9B4C9', accent: '#F4EEF8', shirt: '#8E6CEF',
        favorite: 'pasta',
        personality: 'Food expert',
        lines: {
            excellent: 'Perfect! Everything is just right.',
            good: 'Very good. I like it!',
            okay: 'It is okay. Some things were wrong.',
            poor: 'Sorry, this is not right.'
        }
    },
    {
        id: 'jack', name: 'Jack', species: 'fox',
        fur: '#F08A3C', accent: '#FFF1E0', shirt: '#4AA3F0',
        favorite: 'pizza',
        personality: 'Loves new food',
        lines: {
            excellent: 'Amazing! Five stars from me!',
            good: 'Really tasty. Well done!',
            okay: 'Pretty good, but not perfect.',
            poor: 'Hmm, something went wrong.'
        }
    },
    {
        id: 'mia-panda', name: 'Mia', species: 'panda',
        fur: '#FFFFFF', accent: '#2B2B2B', shirt: '#FFC93C',
        favorite: 'cupcakes',
        personality: 'Loves sweets',
        lines: {
            excellent: 'So soft and sweet! I love it!',
            good: 'Lovely! Thank you, chef!',
            okay: 'It is nice, but a little off.',
            poor: 'Oh dear, I did not enjoy it.'
        }
    },
    {
        id: 'ben', name: 'Ben', species: 'puppy',
        fur: '#E8C48E', accent: '#9B6A3F', shirt: '#E8553D',
        favorite: 'biryani',
        personality: 'Always happy',
        lines: {
            excellent: 'Woof! Best meal ever!',
            good: 'Yum yum! Can I have more?',
            okay: 'Tasty! But it can be better.',
            poor: 'Ruff... not my favourite.'
        }
    }
];

/**
 * Random moods. focus = the score category this customer cares about today.
 */
export const MOODS = [
    { focus: 'timing', text: 'Very hungry! Wants it cooked just right.' },
    { focus: 'presentation', text: 'Wants a pretty plate.' },
    { focus: 'ingredients', text: 'Wants the right ingredients.' },
    { focus: 'temperature', text: 'Likes food made at the right heat.' },
    { focus: 'mixing', text: 'Likes a soft, smooth taste.' },
    { focus: 'preparation', text: 'Likes neat, even pieces.' }
];
