import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Selection } from 'react-native/types_generated/Libraries/Components/TextInput/TextInput.flow';

// ⚠️ IMPORTANTE: Cambiar esto con tu IP LOCAL
// Para obtener tu IP:
// Windows: ipconfig (busca IPv4 Address)
// Mac/Linux: ifconfig (busca inet)
// Ejemplo: http://192.168.1.100:3000/api
// NO usar localhost ni 127.0.0.1 en la app móvil
const API_BASE_URL = 'https://api-react-app-one.vercel.app/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error('Error obteniendo token:', error);
  }
  return config;
});

export const authService = {

  register: async (Usuario: string, Correo: string, Tel: string, Documento: number, TipoUsu: Selection) => {
    try {
      const response = await api.post('/registro', {
        Usuario,
        Correo,
        Tel,
        Documento,
        TipoUsu
      });
      
      if (response.data.token) {
        await AsyncStorage.setItem('authToken', response.data.token);
      }
      
      return response.data;
    } catch (error: any) {

      const resp = error?.response?.data;
      if (resp) return Promise.reject(resp);


      const msg = error?.message || '';
      if (msg.includes('Network Error') || msg.includes('timeout')) {
        if (API_BASE_URL.includes('x.x')) {
          return Promise.reject({ success: false, message: 'Network Error: actualiza `API_BASE_URL` en services/authService.ts con tu IP local y asegúrate de que el servidor esté corriendo.' });
        }
        return Promise.reject({ success: false, message: 'Network Error: verifica que el servidor esté en ejecución y que la URL sea accesible desde el dispositivo.' });
      }

      return Promise.reject({ success: false, message: error?.message || 'Error desconocido' });
    }
  },

  // Login
  login: async (email: string, password: string) => {
    try {
      const response = await api.post('/login', {
        email,
        password,
      });
      
      if (response.data.token) {
        await AsyncStorage.setItem('authToken', response.data.token);
      }
      
      return response.data;
    } catch (error: any) {
      const resp = error?.response?.data;
      if (resp) return Promise.reject(resp);
      const msg = error?.message || '';
      if (msg.includes('Network Error') || msg.includes('timeout')) {
        if (API_BASE_URL.includes('x.x')) {
          return Promise.reject({ success: false, message: 'Network Error: actualiza `API_BASE_URL` en services/authService.ts con tu IP local y asegúrate de que el servidor esté corriendo.' });
        }
        return Promise.reject({ success: false, message: 'Network Error: verifica que el servidor esté en ejecución y que la URL sea accesible desde el dispositivo.' });
      }
      return Promise.reject({ success: false, message: error?.message || 'Error desconocido' });
    }
  },

  // Verificar token
  verifyToken: async () => {
    try {
      const response = await api.post('/verify-token');
      return response.data;
    } catch (error: any) {
      const resp = error?.response?.data;
      if (resp) return Promise.reject(resp);
      const msg = error?.message || '';
      if (msg.includes('Network Error') || msg.includes('timeout')) {
        if (API_BASE_URL.includes('x.x')) {
          return Promise.reject({ success: false, message: 'Network Error: actualiza `API_BASE_URL` en services/authService.ts con tu IP local y asegúrate de que el servidor esté corriendo.' });
        }
        return Promise.reject({ success: false, message: 'Network Error: verifica que el servidor esté en ejecución y que la URL sea accesible desde el dispositivo.' });
      }
      return Promise.reject({ success: false, message: error?.message || 'Token inválido' });
    }
  },

  // Logout
  logout: async () => {
    try {
      await AsyncStorage.removeItem('authToken');
      return { success: true, message: 'Sesión cerrada' };
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      throw error;
    }
  },
};