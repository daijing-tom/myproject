// src/api/request.js
import axios from 'axios'

const request = axios.create({
  baseURL: '/api',  // 确认是 8088
  timeout: 10000,
  withCredentials: true
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 登录接口不需要 token
    if (config.url === '/user/login') {
      console.log('登录接口，跳过 token 检查');
      return config;
    }
    
    const token = localStorage.getItem("token");
    
    console.log('========== 请求拦截器 ==========');
    console.log('URL:', config.url);
    console.log('Token存在?', !!token);
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ 已添加 Authorization:', config.headers.Authorization);
    } else {
      console.log('❌ 没有token');
      // 可以在这里跳转到登录页
      // window.location.href = '/login';
    }
    
    return config;
  },
  (error) => {
    console.error('请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
request.interceptors.response.use(
  (res) => {
    console.log('响应拦截器 - 状态码:', res.status);
    console.log('响应拦截器 - 数据:', res.data);
    
    if (res.data && res.data.code === 401) {
      alert("登录已过期，请重新登录");
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    
    // 注意：这里直接返回 res.data
    return res.data;
  },
  (error) => {
    console.error('响应拦截器错误:', error);
    if (error.response?.status === 401) {
      alert("登录已过期，请重新登录");
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default request;