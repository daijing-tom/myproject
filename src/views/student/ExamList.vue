<!-- src/views/student/ExamList.vue -->
<template>
  <div class="exam-list-container">
    <!-- 头部 -->
    <div class="page-header">
      <h2>📚 考试列表</h2>
      <p>选择您要参加的考试，点击「开始考试」按钮</p>
    </div>

    <!-- 加载中 -->
    <div v-if="loading" class="loading-container">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>加载考试列表...</span>
    </div>

    <!-- 考试列表 -->
    <div v-else-if="examList.length > 0" class="exam-grid">
      <div 
        v-for="exam in examList" 
        :key="exam.id" 
        class="exam-card"
      >
        <!-- 卡片头部 -->
        <div class="card-header">
          <h3>{{ exam.examName }}</h3>
          <el-tag type="primary" size="small">{{ exam.totalScore }}分</el-tag>
        </div>

        <!-- 卡片内容 -->
        <div class="card-content">
          <div class="info-row">
            <div class="info-item">
              <el-icon><Clock /></el-icon>
              <span>时长：{{ exam.examTime }}分钟</span>
            </div>
            <div class="info-item">
              <el-icon><Flag /></el-icon>
              <span>总分：{{ exam.totalScore }}分</span>
            </div>
          </div>

          <div class="question-types">
            <div class="type-tag" v-if="exam.radioCount > 0">
              <span class="type-name">单选题</span>
              <span class="type-count">{{ exam.radioCount }}题</span>
              <span class="type-score">{{ exam.radioScore }}分/题</span>
            </div>
            <div class="type-tag" v-if="exam.multipleCount > 0">
              <span class="type-name">多选题</span>
              <span class="type-count">{{ exam.multipleCount }}题</span>
              <span class="type-score">{{ exam.multipleScore }}分/题</span>
            </div>
            <div class="type-tag" v-if="exam.judgeCount > 0">
              <span class="type-name">判断题</span>
              <span class="type-count">{{ exam.judgeCount }}题</span>
              <span class="type-score">{{ exam.judgeScore }}分/题</span>
            </div>
            <div class="type-tag" v-if="exam.saqCount > 0">
              <span class="type-name">简答题</span>
              <span class="type-count">{{ exam.saqCount }}题</span>
              <span class="type-score">{{ exam.saqScore }}分/题</span>
            </div>
          </div>
        </div>

        <!-- 卡片底部按钮 -->
        <div class="card-footer">
          <el-button @click="viewDetail(exam)">查看详情</el-button>
          <el-button type="primary" @click="handleStartExam(exam)">
            开始考试
          </el-button>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <el-empty v-else description="暂无考试，请稍后再来" />

    <!-- 考试详情弹窗 -->
    <el-dialog v-model="detailVisible" :title="currentExam.examName" width="500px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="考试名称">{{ currentExam.examName }}</el-descriptions-item>
        <el-descriptions-item label="考试时长">{{ currentExam.examTime }}分钟</el-descriptions-item>
        <el-descriptions-item label="总分">{{ currentExam.totalScore }}分</el-descriptions-item>
        <el-descriptions-item label="单选题">{{ currentExam.radioCount }}题，每题{{ currentExam.radioScore }}分</el-descriptions-item>
        <el-descriptions-item label="多选题">{{ currentExam.multipleCount }}题，每题{{ currentExam.multipleScore }}分</el-descriptions-item>
        <el-descriptions-item label="判断题">{{ currentExam.judgeCount }}题，每题{{ currentExam.judgeScore }}分</el-descriptions-item>
        <el-descriptions-item label="简答题">{{ currentExam.saqCount }}题，每题{{ currentExam.saqScore }}分</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleStartExam(currentExam)">开始考试</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Loading, Clock, Flag } from '@element-plus/icons-vue'
import { getExamList, startExam } from '@/api/exam'
import { ElMessage, ElMessageBox } from 'element-plus'
const router = useRouter()
const loading = ref(false)
const examList = ref([])
const detailVisible = ref(false)
const currentExam = ref({})

// 获取考试列表
const loadExamList = async () => {
  loading.value = true
  try {
    const res = await getExamList()
    console.log('考试列表返回:', res)
    
    // 根据你的后端返回格式：res 直接就是数组
    if (Array.isArray(res)) {
      examList.value = res
      console.log('✅ 加载成功，考试数量:', examList.value.length)
    } else if (res && res.code === 200 && Array.isArray(res.data)) {
      // 兼容 Result 包装格式
      examList.value = res.data
      console.log('✅ 加载成功（Result格式），考试数量:', examList.value.length)
    } else {
      console.warn('数据格式异常:', res)
      examList.value = []
    }
  } catch (error) {
    console.error('加载考试列表失败:', error)
    ElMessage.error('加载考试列表失败，请检查网络')
  } finally {
    loading.value = false
  }
}

// 开始考试
const handleStartExam = async (exam) => {
  // 显示确认对话框
  try {
    await ElMessageBox.confirm(
      `确定开始「${exam.examName}」考试吗？\n考试时长：${exam.examTime}分钟\n总分：${exam.totalScore}分`,
      '开始考试',
      {
        confirmButtonText: '确定开始',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    const res = await startExam(exam.id)
    console.log('开始考试响应:', res)
    
    // 根据返回格式处理
    let recordId = null
    if (res && res.code === 200) {
      recordId = res.data?.recordId
      ElMessage.success(res.msg || '开始考试成功！')
    } else if (res && res.recordId) {
      recordId = res.recordId
      ElMessage.success('开始考试成功！')
    } else {
      ElMessage.error(res?.msg || '开始考试失败')
      return
    }
    
    // 跳转到考试页面
  // 正确跳转
router.push({
  path: `/exam/take/${exam.id}`,  // ✅ 注意顺序：/exam/take/1
  query: { recordId: res.data.recordId }
})
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error('开始考试失败:', error)
      ElMessage.error(error.response?.data?.msg || '开始考试失败')
    }
  }
}

// 查看详情
const viewDetail = (exam) => {
  currentExam.value = exam
  detailVisible.value = true
}

onMounted(() => {
  loadExamList()
})
</script>

<style scoped>
.exam-list-container {
  padding: 20px;
  min-height: 100%;
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  color: #00ccff;
  margin-bottom: 8px;
  font-size: 24px;
}

.page-header p {
  color: #99ccff;
  font-size: 14px;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 60px;
  color: #00ccff;
  font-size: 16px;
}

.exam-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 20px;
}

.exam-card {
  background: rgba(6, 15, 40, 0.85);
  border: 1px solid #004c99;
  border-radius: 16px;
  padding: 20px;
  transition: all 0.3s ease;
  backdrop-filter: blur(4px);
}

.exam-card:hover {
  transform: translateY(-4px);
  border-color: #00ccff;
  box-shadow: 0 8px 24px rgba(0, 102, 255, 0.25);
  background: rgba(6, 15, 40, 0.95);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #004c99;
}

.card-header h3 {
  color: #00ccff;
  font-size: 18px;
  margin: 0;
}

.card-content {
  margin-bottom: 20px;
}

.info-row {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #a0cfff;
  font-size: 14px;
}

.info-item .el-icon {
  color: #00ccff;
}

.question-types {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.type-tag {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: rgba(0, 76, 153, 0.4);
  border-radius: 20px;
  font-size: 12px;
}

.type-name {
  color: #00ccff;
}

.type-count {
  color: #ffcc00;
}

.type-score {
  color: #66ff66;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid #004c99;
}

:deep(.el-dialog) {
  background: #060f28;
  border: 1px solid #004c99;
}

:deep(.el-dialog__title) {
  color: #00ccff;
}

:deep(.el-descriptions__label) {
  background: rgba(0, 76, 153, 0.3);
  color: #00ccff;
}

:deep(.el-descriptions__content) {
  background: rgba(6, 15, 40, 0.8);
  color: #fff;
}
</style>