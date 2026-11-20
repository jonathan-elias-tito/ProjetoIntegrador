import { HttpInterceptorFn } from '@angular/common/http';
import { API_URL, CHAVE_TOKEN } from './api';

/** Envia o token do dono em todas as chamadas para a API. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem(CHAVE_TOKEN);
  if (token && req.url.startsWith(API_URL)) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(req);
};
