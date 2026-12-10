// ===== Welcome popup: edit this file to customise it (then redeploy the app/ folder) =====
// Shown once a day for `days` days after a user's first visit, then only via the "?" button.
// version: change this number (2, 3...) to show the popup again to EVERYONE for another `days` days (e.g. new announcement).
// intro: separate paragraphs with a BLANK LINE (a single line break inside a paragraph is kept too). Plain text only, no HTML.
// points (optional): list of { icon, title, text }. icon = home, users, user, plus, arrow, help, shield, act, copy, cal, dl, clock, pin, link, share, pencil, enter, cash, info
const WELCOME = {
  version: 1,
  days: 5,
  title: 'Welcome to Sport in Budapest',
  intro: `Dear friends in Budapest. When I recently reopened the website, I was pleased to see that you are still using this system to organize five-a-side matches in Budapest, and I am very happy about it!

So, to thank you, I decided to finally improve the interface of my site and allow you to download it as a web app on your phones.

I have also made some improvements regarding the database: there is no longer a limit on data transfers as before, however, it may be slower when sending data.

I hope you will like this new version. If you have any questions about its operation or if you would like to suggest improvements, don't hesitate! I am Mathis Mouawad on Messenger.

Don't hesitate to share this web app with your friends to simplify your organization of sports games! (I used it for padel, running, soccer, tennis, and badminton, so you can add all your sports groups to it)

Thank you again for using the app, it was a pleasure to play with you.`,
  points: [
    { icon: 'user', title: 'Your profile', text: 'Pick a name or a nickname. Your personal code (Profile tab) restores your account on any phone, so keep it safe.' },
    { icon: 'users', title: 'Groups', text: 'Join a group with an invite link or code, or create your own.' },
    { icon: 'cal', title: 'Matches', text: "Tap I'm in to take a spot. Spots follow arrival order and extra players wait for a withdrawal." },
    { icon: 'shield', title: 'Fair play', text: 'Withdrawing less than 24 h before kick-off counts as a late withdrawal in your reliability score.' }
  ],
  button: "Let's play"
};
