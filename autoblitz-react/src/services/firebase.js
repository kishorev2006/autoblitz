import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey:            'AIzaSyDT33bMazyP5lS7DgZq0ah0FgWEARysy_0',
  authDomain:        'smartautostand.firebaseapp.com',
  projectId:         'smartautostand',
  storageBucket:     'smartautostand.firebasestorage.app',
  messagingSenderId: '1008350026611',
  appId:             '1:1008350026611:web:29e8737cf40dcc6af10306',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
