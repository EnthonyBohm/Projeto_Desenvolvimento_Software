import axios from 'axios';
import { obterSessao } from './auth';

export const api = axios.create({
    baseURL: 'http://localhost:8080',
});

api.interceptors.request.use((config) => {
    const sessao = obterSessao();
    const isRotaPublicaAuth =
        config.url === '/auth/login' ||
        (config.url === '/usuarios' && config.method?.toLowerCase() === 'post');

    if (sessao?.token && !isRotaPublicaAuth) {
        config.headers.Authorization = `Bearer ${sessao.token}`;
    }

    return config;
});