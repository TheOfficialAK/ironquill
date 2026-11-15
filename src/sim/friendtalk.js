/* Healing that reaches a friendly party (14 Nov, the user: "Yes, when fighting together"): the words. When a hero's
   heal, ward or song lands on one of another party fighting beside the Company, the healer calls to them; when one of
   theirs mends a hero of ours, the hero thanks them; one of theirs answers our healer now and then. Battle banter in
   every voice (merged into sim/talk.js BATTLE, said by sim/run.js friendSaid on the run's banter stream only), so the
   language engine's battle check reads them. Cosmetic. The lines are private: counts only in docs and reports. */
const BT = o => o;
export const FRIEND_TALK = {
  // our healer's light reaching the other party
  friendHeal: BT({gruff: ['Stay in reach, you lot.', 'Close up. I can\'t mend you over there.', 'Got you too. Keep swinging.'],
    dry: ['Yours as well, free of charge.', 'Don\'t mention it. Really.', 'Stand closer if you want more of that.'],
    grand: ['My light is yours too, friends!', 'Stand with us and be mended!', 'Fight on, allies! I have you!'],
    warm: ['There, that\'s better. Stay near me.', 'I\'ve got you too, friends.', 'Keep close, all of you.'],
    eager: ['Got you as well!', 'Friends too! Keep going!', 'That one\'s for you lot!'],
    nervous: ['Did that reach you? Good. Good.', 'Stay close, please.', 'I can mend you if you\'re near.'],
    blunt: ['You too. Fight.', 'Mended. Move.', 'In reach. Stay.'],
    poetic: ['The light knows no banners.', 'Mend, friends. The night is long.', 'Take it, strangers. Stand.'],
    devout: ['Blessings on you too, friends.', 'The gods mend whoever stands with us.', 'Be whole, allies.'],
    sly: ['Consider it a loan.', 'Don\'t say I never gave you anything.', 'You owe me a drink.'],
    cheerful: ['One for the neighbours!', 'There you go, friends!', 'Everybody gets some!'],
    stoic: ['Allies too.', 'Mended. Hold.', 'Stand.'],
    fierce: ['On your feet, friends! Fight!', 'Mended. Now hit them!', 'You too. No falling here!']}),
  // a hero of ours mended by one of theirs
  friendThanks: BT({gruff: ['Thanks. Owe you one.', 'Good timing.', 'That helped.'],
    dry: ['How kind. Truly.', 'I\'ll put that in my will.', 'Well, that was useful.'],
    grand: ['My thanks, friend!', 'A noble deed, ally!', 'I am in your debt!'],
    warm: ['Oh, thank you!', 'Bless you, friend.', 'That\'s kind of you.'],
    eager: ['Thanks! I needed that!', 'You\'re a marvel!', 'Ha! Back in it!'],
    nervous: ['Oh. Oh, thank you.', 'Thank you. I thought...', 'That was close. Thanks.'],
    blunt: ['Thanks.', 'Needed that.', 'Good.'],
    poetic: ['A kindness, in all this.', 'Thank you, stranger.', 'Light from an unlooked-for hand.'],
    devout: ['Bless your hands, friend.', 'The gods sent you. Thank you.', 'Thank you. Truly.'],
    sly: ['Did that for free? Fool. Thanks.', 'I\'ll remember that.', 'Kind of you. Suspiciously.'],
    cheerful: ['Thanks, friend!', 'Lovely, ta!', 'Oh, that\'s better!'],
    stoic: ['Thanks.', 'Noted.', 'Good.'],
    fierce: ['Ha! Thanks, friend!', 'Good! Now, back at them!', 'That\'s the stuff. Thanks!']})
};
/* one of theirs answering our healer (no voice of their own: a plain word) */
export const FRIEND_SAY = ['Thanks!', 'Much obliged!', 'Good of you!', 'We owe you one.', 'That\'s the stuff!', 'Bless you, friend.'];
