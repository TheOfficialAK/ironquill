/* Firebase web app config for the ironquill-eaa9f project. A web API key is public by design: access is controlled
   by the security rules in firestore.rules. authDomain is the hosting domain so Google sign-in by redirect works
   inside the installed iPhone app. */
export const firebaseConfig = {
  apiKey: 'AIzaSyAxVxA9crvvUyDWofQMYj_NHYGgVYme6t4',
  authDomain: 'ironquill-eaa9f.web.app',
  projectId: 'ironquill-eaa9f',
  storageBucket: 'ironquill-eaa9f.firebasestorage.app',
  messagingSenderId: '346957989562',
  appId: '1:346957989562:web:f4c328bd56e336d86da483'
};
/* the only account allowed to play (Firestore rules enforce the same address) */
export const OWNER_EMAIL = 'alastairkhoolt@gmail.com';
