const CHAVE_TOKEN = 'token';
const CHAVE_USER_ID = 'user_id';
const CHAVE_ROLES = 'roles';
const CHAVE_EXPIRES_AT = 'expires_at';

export function salvarSessao(dadosLogin) {
    localStorage.setItem(CHAVE_TOKEN, dadosLogin.token);
    localStorage.setItem(CHAVE_USER_ID, String(dadosLogin.user_id));
    localStorage.setItem(CHAVE_ROLES, JSON.stringify(dadosLogin.roles || []));

    if (dadosLogin.expires_in) {
        const expiraEm = Date.now() + Number(dadosLogin.expires_in) * 1000;
        localStorage.setItem(CHAVE_EXPIRES_AT, String(expiraEm));
    }

    window.dispatchEvent(new Event('auth-change'));
}

export function limparSessao() {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_USER_ID);
    localStorage.removeItem(CHAVE_ROLES);
    localStorage.removeItem(CHAVE_EXPIRES_AT);

    window.dispatchEvent(new Event('auth-change'));
}

export function obterSessao() {
    const token = localStorage.getItem(CHAVE_TOKEN);
    if (!token) return null;

    const expiresAt = Number(localStorage.getItem(CHAVE_EXPIRES_AT));
    if (expiresAt && Date.now() > expiresAt) {
        limparSessao();
        return null;
    }

    const userId = Number(localStorage.getItem(CHAVE_USER_ID));
    let roles = [];
    try {
        roles = JSON.parse(localStorage.getItem(CHAVE_ROLES) || '[]');
    } catch {
        roles = [];
    }

    return { token, userId, roles };
}

export function temRole(role) {
    const sessao = obterSessao();
    return Boolean(sessao?.roles?.includes(role));
}