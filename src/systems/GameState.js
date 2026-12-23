/**
 * GameState.js
 * ------------------------------------------------------------------
 * The current play session, shared by all scenes.
 * (Phaser's registry could also be used; a plain module is simpler to read.)
 *
 * Flow: chef → dish → cooking result → customer → delivery reaction
 */
export const GameState = {
    chef: null,      // { id, name, title, look, isCustom }
    dishId: null,    // 'pizza' | 'burger' | ...
    result: null,    // object from ScoringSystem.buildResult()
    timeTaken: 0,    // seconds spent cooking
    customerId: null,
    customerMood: null, // { focus, text } — random mood picked on the customer screen
    reaction: null,  // object from FeedbackSystem.customerReaction()
    coinsEarned: 0,  // score + customer tip for this round
    recorded: false, // true once the round is saved to LocalStorage

    /** Start a new dish with the same chef. */
    newRound() {
        this.dishId = null;
        this.result = null;
        this.timeTaken = 0;
        this.customerId = null;
        this.customerMood = null;
        this.reaction = null;
        this.coinsEarned = 0;
        this.recorded = false;
    },

    /** Back to the very beginning. */
    resetAll() {
        this.chef = null;
        this.newRound();
    }
};
