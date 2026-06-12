import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { Auth, user } from '@angular/fire/auth';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { map, switchMap, take } from 'rxjs/operators';
import { of, from } from 'rxjs';

export const authGuard = (rolesEsperadas: string[]): CanActivateFn => {
  return () => {
    const auth = inject(Auth);
    const firestore = inject(Firestore);
    const router = inject(Router);

    return user(auth).pipe(
      take(1),
      switchMap((usuarioFirebase) => {
        if (!usuarioFirebase) {
          router.navigate(['/selecao-acessos']);
          return of(false);
        }

        const docRef = doc(firestore, 'usuarios', usuarioFirebase.uid);
        return from(getDoc(docRef)).pipe(
          map((docSnap) => {
            if (docSnap.exists()) {
              const dadosUsuario = docSnap.data();
              const cargoUsuario = dadosUsuario['cargo'];

              if (rolesEsperadas.includes(cargoUsuario)) {
                return true;
              }
            }

            alert('Acesso negado: Seu perfil não tem autorização para ver esta página.');
            router.navigate(['/selecao-acessos']);
            return false;
          })
        );
      })
    );
  };
};
