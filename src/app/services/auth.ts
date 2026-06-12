import { inject, Injectable } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, user, User } from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth: Auth = inject(Auth);
  private firestore: Firestore = inject(Firestore);
  private router: Router = inject(Router);

  usuarioLogado$: Observable<User | null> = user(this.auth);

  async cadastrar(email: string, pass: string, nome: string, cargo: string = 'cliente') {
    const credencial = await createUserWithEmailAndPassword(this.auth, email, pass);
    const uid = credencial.user.uid;

    await setDoc(doc(this.firestore, 'usuarios', uid), {
      uid: uid,
      nome: nome,
      email: email,
      cargo: cargo,
      dataCadastro: new Date().toISOString()
    });

    this.redirecionarPorCargo(cargo);
    return uid;
  }

  async login(email: string, pass: string) {
    const credencial = await signInWithEmailAndPassword(this.auth, email, pass);
    const perfil = await this.getPerfil(credencial.user.uid);

    if (perfil && perfil['cargo']) {
      this.redirecionarPorCargo(perfil['cargo']);
    }
    return credencial;
  }

  async logout() {
    await signOut(this.auth);
    this.router.navigate(['/selecao-acessos']);
  }

  async getPerfil(uid: string) {
    const docSnap = await getDoc(doc(this.firestore, 'usuarios', uid));
    return docSnap.exists() ? docSnap.data() : null;
  }

  getUID(): string | undefined {
    return this.auth.currentUser?.uid;
  }

private redirecionarPorCargo(cargo: string) {
    switch (cargo) {
      case 'dono':
        this.router.navigate(['/dashboard']);
        break;
      case 'cliente':
        this.router.navigate(['/cliente/cardapio']);
        break;
      case 'cozinha':
        // 🌟 CORRIGIDO: Agora vai para a tela operacional dos cozinheiros
        this.router.navigate(['/cozinha-tela']);
        break;
      case 'entregador':
        this.router.navigate(['/entregador-tela']);
        break;
      default:
        this.router.navigate(['/selecao']);
    }
  }
}
