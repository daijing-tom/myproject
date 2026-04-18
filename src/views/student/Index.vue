<template>
  <div class="student-layout">
    <!-- 移动端顶部导航栏 -->
    <div class="mobile-header" v-if="isMobile">
      <el-button @click="drawerVisible = true" class="menu-btn">
        <el-icon><Menu /></el-icon>
      </el-button>
      <div class="mobile-title">智考云 · 考生中心</div>
      <el-button @click="handleLogout" class="logout-btn-mobile" text>
        <el-icon><SwitchButton /></el-icon>
      </el-button>
    </div>

    <!-- PC端侧边栏 / 移动端抽屉 -->
    <el-drawer
      v-model="drawerVisible"
      :with-header="false"
      size="240px"
      :append-to-body="true"
      v-if="isMobile"
    >
      <div class="sidebar mobile-sidebar">
        <div class="logo">智考云</div>
        <el-menu
          active-text-color="#00ccff"
          background-color="#060f28"
          text-color="#a0cfff"
          :default-active="$route.path"
          router
          @select="drawerVisible = false"
        >
          <el-menu-item index="/student/exam-list">
            <el-icon><Menu /></el-icon>
            <span>考试列表</span>
          </el-menu-item>
          <el-menu-item index="/student/my-score">
            <el-icon><Trophy /></el-icon>
            <span>我的成绩</span>
          </el-menu-item>
        </el-menu>
        
        <!-- 移动端侧边栏登出按钮 -->
        <div class="logout-section" @click="handleLogout">
          <el-icon><SwitchButton /></el-icon>
          <span>退出登录</span>
        </div>
      </div>
    </el-drawer>

    <!-- PC端固定侧边栏 -->
    <div class="sidebar pc-sidebar" v-else>
      <div class="logo">智考云</div>
      <el-menu
        active-text-color="#00ccff"
        background-color="#060f28"
        text-color="#a0cfff"
        :default-active="$route.path"
        router
      >
        <el-menu-item index="/student/exam-list">
          <el-icon><Menu /></el-icon>
          <span>考试列表</span>
        </el-menu-item>
        <el-menu-item index="/student/my-score">
          <el-icon><Trophy /></el-icon>
          <span>我的成绩</span>
        </el-menu-item>
      </el-menu>
      
      <!-- PC端登出按钮 -->
      <div class="logout-section" @click="handleLogout">
        <el-icon><SwitchButton /></el-icon>
        <span>退出登录</span>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="main">
      <div class="header" v-if="!isMobile">
        <div class="title">考生中心</div>
        <div class="user-info">
          欢迎您，{{ userName }}
          <el-button @click="handleLogout" class="logout-btn" text size="small">
            退出登录
          </el-button>
        </div>
      </div>
      <div class="content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Menu, Trophy, SwitchButton } from '@element-plus/icons-vue'

const router = useRouter()
const drawerVisible = ref(false)
const isMobile = ref(false)
const userName = ref('考生')  // 从 localStorage 获取

// 监听窗口大小，判断是否为移动端
const checkMobile = () => {
  isMobile.value = window.innerWidth <= 768
}

// 获取用户信息
const getUserInfo = () => {
  try {
    const userInfo = localStorage.getItem('userInfo')
    if (userInfo) {
      const info = JSON.parse(userInfo)
      userName.value = info.username || info.realName || '考生'
    }
  } catch (e) {
    console.error('获取用户信息失败', e)
  }
}

// 退出登录
const handleLogout = () => {
  // 清除本地存储
  localStorage.removeItem('token')
  localStorage.removeItem('role')
  localStorage.removeItem('userInfo')
  
  ElMessage.success('已退出登录')
  
  // 跳转到登录页
  router.push('/login')
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
  getUserInfo()
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>

<style scoped>
.student-layout {
  display: flex;
  width: 100%;
  min-height: 100vh;
  background: #020614;
  color: #fff;
  position: relative;
}

/* 移动端顶部栏 */
.mobile-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 56px;
  background: #060f28;
  border-bottom: 1px solid #004c99;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  z-index: 100;
}
.menu-btn {
  color: #00ccff;
  border: none;
  background: transparent;
  padding: 0;
}
.logout-btn-mobile {
  color: #ff6b6b;
  border: none;
  background: transparent;
  padding: 0;
}
.mobile-title {
  flex: 1;
  text-align: center;
  font-size: 16px;
  font-weight: bold;
  color: #00ccff;
  letter-spacing: 2px;
}

/* 侧边栏通用 */
.sidebar {
  background: #060f28;
  border-right: 1px solid #004c99;
  display: flex;
  flex-direction: column;
}
.pc-sidebar {
  width: 220px;
}
.mobile-sidebar {
  height: 100%;
  border-right: none;
}
.logo {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: bold;
  color: #0099ff;
  letter-spacing: 2px;
  border-bottom: 1px solid #004c99;
}

/* 登出按钮区域 */
.logout-section {
  margin-top: auto;
  padding: 20px;
  border-top: 1px solid #004c99;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #ff6b6b;
  cursor: pointer;
  transition: all 0.3s;
}
.logout-section:hover {
  background: rgba(255, 107, 107, 0.1);
  color: #ff8888;
}
.logout-section .el-icon {
  font-size: 18px;
}

/* 主内容区 */
.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
.header {
  height: 56px;
  background: #060f28;
  border-bottom: 1px solid #004c99;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}
.header .title {
  font-size: 16px;
  color: #99ccff;
}
.user-info {
  color: #a0cfff;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.logout-btn {
  color: #ff6b6b;
}
.logout-btn:hover {
  color: #ff8888;
}

.content {
  flex: 1;
  padding: 20px;
  overflow: auto;
  /* 移动端给顶部栏留空间 */
  padding-top: 76px;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .content {
    padding: 76px 12px 12px;
  }
}

/* 滚动条样式 */
.content::-webkit-scrollbar {
  width: 6px;
}
.content::-webkit-scrollbar-track {
  background: #060f28;
}
.content::-webkit-scrollbar-thumb {
  background: #004c99;
  border-radius: 3px;
}
.content::-webkit-scrollbar-thumb:hover {
  background: #00ccff;
}
</style>