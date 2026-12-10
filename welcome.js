// ===== Welcome popup: edit this file to customise it (then redeploy the app/ folder) =====
// Shown once a day for `days` days after a user's first visit, then only via the "?" button.
// version: change this number (2, 3...) to show the popup again to EVERYONE for another `days` days (e.g. new announcement).
// icon: any of home, users, user, plus, arrow, help, shield, act, copy, cal, dl, clock, pin, link, share, pencil, enter, cash, info
const WELCOME = {
  version: 1,
  days: 5,
  title: 'Welcome to Sport in Budapest',
  intro: 'Organise your matches with your friends: propose a game, see who is in, and keep track of who paid.',
  points: [
    { icon: 'user',   title: 'Your profile',  text: 'Pick a name or a nickname. Your personal code (Profile tab) restores your account on any phone, so keep it safe.' },
    { icon: 'users',  title: 'Groups',        text: 'Join a group with an invite link or code, or create your own.' },
    { icon: 'cal',    title: 'Matches',       text: "Tap I'm in to take a spot. Spots follow arrival order and extra players wait for a withdrawal." },
    { icon: 'shield', title: 'Fair play',     text: 'Withdrawing less than 24 h before kick-off counts as a late withdrawal in your reliability score.' }
  ],
  button: "Let's play"
};
