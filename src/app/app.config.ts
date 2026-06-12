import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
// 🌟 ADICIONADO: Importações do módulo de Autenticação do Firebase
import { getAuth, provideAuth } from '@angular/fire/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAjsbx_Bf65onzyTBr-92JB3iurcLyf5Tg",
  authDomain: "dark-kiitchen.firebaseapp.com",
  projectId: "dark-kiitchen",
  storageBucket: "dark-kiitchen.firebasestorage.app",
  messagingSenderId: "628887744679",
  appId: "1:628887744679:web:0c11a7485d6a9838ab2b82",
  measurementId: "G-53M3ZXBY39"
};

export const appConfig: ApplicationConfig = {
  providers: [
    // 🌟 MANTIDO: Sua detecção de mudanças Zoneless oficial
    provideZonelessChangeDetection(),

    provideRouter(routes),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideFirestore(() => getFirestore()),

    // 🌟 INJETADO AQUI: O provedor de Auth para matar o erro NG0201 de vez
    provideAuth(() => getAuth())
  ]
};
