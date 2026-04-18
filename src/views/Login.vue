<template>
  <div class="login-page">
    <div class="scan-line"></div>
    <div class="grid-bg"></div>
    <div class="corner-mark"></div>

    <div class="login-panel">
      <div class="title-group">
        <h1>智考云考试系统</h1>
        <p>人工智能监考 · 多维安全验证 · 实时数据监控</p>
      </div>

      <el-form class="form-box">
        <el-form-item>
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            size="large"
            prefix-icon="user"
          />
        </el-form-item>

        <el-form-item>
          <el-input
            v-model="form.password"
            placeholder="请输入登录密码"
            size="large"
            type="password"
            prefix-icon="lock"
          />
        </el-form-item>

        <el-form-item>
          <el-button class="login-button" type="primary" block size="large" @click="handleLogin">
            验 证 身 份 登 录
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/api/auth' 
// 修复：加上这一行！
import { ElMessage } from 'element-plus'

const router = useRouter()
const form = ref({ username: 'student01', password: '123456' })
  const handleLogin = async () => {  // 2. 建议改个名字，避免和导入的login冲突
  try {
    // 3. 直接使用导入的 login 方法，不需要写 request.post
    const res = await login({
      username: form.value.username,
      password: form.value.password
    })
    console.log(2)
    const user = res
     console.log(user)
    localStorage.setItem('role', user.data.role)
    localStorage.setItem("token", res.data.token);
    // 根据角色跳转
    if (user.data.role === 1) {
      router.push('/student/exam-list')
    } else if (user.data.role === 2) {
      router.push('/teacher/exam-manage')
    } else if (user.data.role === 3) {
      router.push('/admin/user-manage')
    }
  } catch (err) {
    ElMessage.error('用户名或密码错误！')
    console.error(err)
  }
}
</script>

<style scoped>
.login-page {
  width: 100%;
  min-height: 100vh;
  background: #020614;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 20px;
  box-sizing: border-box;
}

.grid-bg {
  position: absolute;
  width: 150%;
  height: 150%;
  background-image:
    linear-gradient(90deg, rgba(0, 119, 255, 0.08) 1px, transparent 1px),
    linear-gradient(rgba(0, 119, 255, 0.08) 1px, transparent 1px);
  background-size: 100px 100px;
  animation: grid 15s linear infinite;
  z-index: 1;
}
@keyframes grid {
  0% { transform: translate(0, 0); }
  100% { transform: translate(-100px, -100px); }
}

.scan-line {
  position: absolute;
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom,
    transparent 0%,
    rgba(0, 102, 255, 0.15) 50%,
    transparent 100%);
  animation: scan 6s linear infinite;
  z-index: 2;
}
@keyframes scan {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100%); }
}

.corner-mark::before,
.corner-mark::after,
.corner-mark b::before,
.corner-mark b::after {
  content: '';
  position: absolute;
  width: 16px;
  height: 16px;
  border-color: #0099ff;
  border-style: solid;
  border-width: 2px 2px 0 0;
}
.corner-mark::before { top: 20px; left: 20px; }
.corner-mark::after { top: 20px; right: 20px; transform: rotate(90deg); }
.corner-mark b::before { bottom: 20px; left: 20px; transform: rotate(-90deg); }
.corner-mark b::after { bottom: 20px; right: 20px; transform: rotate(180deg); }
.corner-mark {
  position: absolute;
  inset: 0;
  z-index: 3;
}

.login-panel {
  width: 100%;
  max-width: 460px;
  padding: clamp(30px, 8vw, 60px) clamp(25px, 6vw, 50px);
  background: rgba(0, 15, 40, 0.6);
  border: 1px solid rgba(0, 123, 255, 0.4);
  border-radius: clamp(16px, 4vw, 24px);
  backdrop-filter: blur(30px);
  box-shadow: 0 0 80px rgba(0, 123, 255, 0.25);
  position: relative;
  z-index: 10;
}

.title-group {
  text-align: center;
  color: #fff;
  margin-bottom: clamp(24px, 6vw, 40px);
}
.title-group h1 {
  font-size: clamp(22px, 5vw, 30px);
  margin: 0;
  font-weight: 700;
  letter-spacing: 2px;
  text-shadow: 0 0 20px #0099ff;
}
.title-group p {
  font-size: clamp(12px, 2.5vw, 14px);
  color: #99ccff;
  margin-top: 8px;
}

:deep(.el-input__wrapper) {
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(0, 123, 255, 0.3);
  border-radius: 10px;
  box-shadow: none;
}
:deep(.el-input__inner) {
  color: #e6f7ff;
  font-size: 15px;
}

.login-button {
  height: 48px;
  font-size: 16px;
  font-weight: bold;
  letter-spacing: 1px;
  border-radius: 10px;
  background: linear-gradient(90deg, #0066ff, #00ccff);
  border: none;
  box-shadow: 0 0 30px rgba(0, 153, 255, 0.4);
  transition: 0.3s;
}
.login-button:hover {
  transform: scale(1.02);
  box-shadow: 0 0 50px rgba(0, 153, 255, 0.7);
}
</style>