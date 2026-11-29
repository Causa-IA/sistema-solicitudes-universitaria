import { request } from '../http.js';

// El login usa OAuth2PasswordRequestForm: el correo viaja en el campo "username"
export const authRepo = {
  login: (correo, password) =>
    request('/auth/login', { method: 'POST', form: { username: correo, password }, auth: false }),
  perfil: () => request('/auth/me')
};
