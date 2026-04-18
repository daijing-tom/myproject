// src/api/auth.js
import request from './request'

// 登录接口
export function login(data) {
  return request.post('/user/login', data)
}