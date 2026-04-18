<template>
  <div class="my-score-page">
    <div class="page-title">我的考试成绩</div>

    <div class="table-card">
      <!-- PC端表格 -->
      <el-table :data="scoreList" border stripe class="pc-table">
        <el-table-column prop="recordId" label="记录ID" width="80" />
        <el-table-column prop="examName" label="考试名称" min-width="150" />
        <el-table-column prop="score" label="得分" width="120">
          <template #default="scope">
            <span :class="scope.row.status === 2 ? 'score-done' : 'score-pending'">
              {{ scope.row.score }} / {{ scope.row.totalScore }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="statusText" label="状态" width="100">
          <template #default="scope">
            <span :class="scope.row.status === 2 ? 'status-done' : 'status-pending'">
              {{ scope.row.statusText }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="160" />
        <el-table-column prop="endTime" label="交卷时间" width="160" />
        <!-- 添加操作列 -->
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="scope">
            <el-button link type="primary" @click="viewDetail(scope.row)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 移动端列表 -->
      <div class="mobile-list" v-if="isMobile">
        <div class="score-item" v-for="item in scoreList" :key="item.recordId">
          <div class="exam-name">{{ item.examName }}</div>
          <div class="score">
            得分：{{ item.score }} / {{ item.totalScore }} 分
          </div>
          <div class="status">
            <span :class="item.status === 2 ? 'status-done' : 'status-pending'">
              {{ item.statusText }}
            </span>
          </div>
          <div class="time" v-if="item.startTime">开始：{{ item.startTime }}</div>
          <div class="time" v-if="item.endTime">交卷：{{ item.endTime }}</div>
          <!-- 移动端添加查看详情按钮 -->
          <el-button link type="primary" @click="viewDetail(item)" class="detail-btn">
            查看详情
          </el-button>
        </div>
      </div>

      <!-- 空状态 -->
      <el-empty v-if="!loading && scoreList.length === 0" description="暂无考试成绩" />
    </div>

    <!-- 详情弹窗 -->
    <el-dialog 
      v-model="detailVisible" 
      :title="`考试详情 - ${currentExam.examName}`" 
      width="900px"
      class="exam-detail-dialog"
      destroy-on-close
    >
      <div class="detail-content" v-loading="detailLoading">
        <!-- 概要信息 -->
        <div class="summary-info">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="得分">
              <span :class="currentExam.score >= (currentExam.totalScore / 2) ? 'pass' : 'fail'">
                {{ currentExam.score }} / {{ currentExam.totalScore }} 分
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              {{ currentExam.statusText }}
            </el-descriptions-item>
            <el-descriptions-item label="开始时间">
              {{ currentExam.startTime }}
            </el-descriptions-item>
            <el-descriptions-item label="交卷时间">
              {{ currentExam.endTime }}
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 答题详情列表 -->
        <div class="questions-list">
          <h3>答题详情</h3>
          <div 
            v-for="(q, index) in questionDetails" 
            :key="q.questionId"
            class="question-item"
            :class="{ 'correct': q.isCorrect, 'wrong': !q.isCorrect && q.userAnswer }"
          >
            <div class="question-header">
              <span class="q-num">第 {{ index + 1 }} 题</span>
              <span class="q-type">{{ getTypeName(q.questionType) }}</span>
              <span class="q-score">得分：{{ q.score }} / {{ q.questionScore }}</span>
            </div>
            <div class="question-title">{{ q.questionTitle }}</div>
            <div class="answer-info">
              <div class="user-answer">
                <span class="label">你的答案：</span>
                <span :class="{ 'wrong-answer': !q.isCorrect && q.userAnswer }">
                  {{ q.userAnswer || '未作答' }}
                </span>
              </div>
              <div class="correct-answer" v-if="!q.isCorrect && q.correctAnswer">
                <span class="label">正确答案：</span>
                <span>{{ q.correctAnswer }}</span>
              </div>
              <div class="remark" v-if="q.remark">
                <span class="label">备注：</span>
                <span>{{ q.remark }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import request from '../../api/request'
import { ElMessage } from 'element-plus'

const scoreList = ref([])
const isMobile = ref(false)
const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const currentExam = ref({})
const questionDetails = ref([])

// 获取考试成绩
const getMyScores = async () => {
  loading.value = true
  try {
    console.log("当前baseURL：", request.defaults.baseURL)
    const res = await request.get('/exam/myRecords')
    console.log('完整响应:', res)
    
    if (res && res.code === 200) {
      scoreList.value = res.data || []
      console.log('考试成绩列表:', scoreList.value)
    } else if (res && res.data && res.data.code === 200) {
      scoreList.value = res.data.data || []
    } else {
      scoreList.value = []
    }
    
  } catch (err) {
    console.error('获取成绩失败:', err)
    ElMessage.error('获取成绩失败')
    scoreList.value = []
  } finally {
    loading.value = false
  }
}

// 查看详情
const viewDetail = async (record) => {
  currentExam.value = record
  detailVisible.value = true
  detailLoading.value = true
  
  try {
   const res = await request.get(`/exam/result/${record.recordId}`)
    console.log('答题详情:', res)
    
    if (res && res.code === 200) {
      questionDetails.value = res.data || []
    } else {
      ElMessage.error('获取答题详情失败')
      questionDetails.value = []
    }
  } catch (err) {
    console.error('获取答题详情失败:', err)
    ElMessage.error('获取答题详情失败')
    questionDetails.value = []
  } finally {
    detailLoading.value = false
  }
}

// 获取题型名称
const getTypeName = (type) => {
  const types = { 1: '单选题', 2: '多选题', 3: '判断题', 4: '简答题' }
  return types[type] || '未知'
}

const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
}

onMounted(() => {
  getMyScores()
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>
<style scoped>
.my-score-page {
  color: #fff;
  width: 100%;
  padding: 20px;
  box-sizing: border-box;
}
.page-title {
  font-size: clamp(24px, 5vw, 32px);
  margin-bottom: 24px;
  color: #ffffff;
  font-weight: bold;
}
.table-card {
  background: rgba(0, 15, 40, 0.85);
  border: 1px solid #0099ff;
  border-radius: 16px;
  padding: 20px;
  backdrop-filter: blur(20px);
  overflow: hidden;
  box-shadow: 0 0 40px rgba(0, 153, 255, 0.2);
}

:deep(.el-table) {
  --el-table-bg-color: transparent !important;
  --el-table-text-color: #ffffff !important;
  --el-table-header-text-color: #ffffff !important;
  --el-table-header-bg-color: rgba(0, 80, 160, 0.9) !important;
  --el-table-row-hover-bg-color: rgba(0, 120, 220, 0.4) !important;
  --el-table-border-color: rgba(0, 153, 255, 0.6) !important;
  --el-table-row-bg-color: rgba(0, 40, 80, 0.7) !important;
  --el-table-stripe-bg-color: rgba(0, 60, 120, 0.7) !important;
}

:deep(.el-table th) {
  color: #ffffff !important;
  font-weight: bold !important;
  font-size: 16px !important;
  background-color: rgba(0, 80, 160, 0.9) !important;
}

:deep(.el-table td) {
  color: #ffffff !important;
  font-size: 15px !important;
  background-color: rgba(0, 40, 80, 0.7) !important;
}

:deep(.el-table__body tr.el-table__row--striped td) {
  background-color: rgba(0, 60, 120, 0.7) !important;
}

.pc-table { display: table; }
.mobile-list { display: none; }

@media (max-width: 768px) {
  .pc-table { display: none !important; }
  .mobile-list { display: block !important; }
}

.score-item {
  background: rgba(0, 40, 80, 0.8);
  border: 1px solid rgba(0, 153, 255, 0.5);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  color: #fff;
}

.exam-name {
  font-size: 16px;
  color: #ffffff !important;
  font-weight: bold;
  margin-bottom: 8px;
}

.score {
  color: #00ccff !important;
  font-size: 14px;
  margin-bottom: 4px;
}

.status {
  color: #99ccff !important;
  font-size: 13px;
  margin-bottom: 4px;
}

.time {
  color: #aaddff !important;
  font-size: 12px;
}

.status-done {
  color: #4aff7c !important;
  font-weight: bold;
}

.status-pending {
  color: #ffdd5c !important;
  font-weight: bold;
}

.score-done {
  color: #4aff7c !important;
  font-weight: bold;
}

.score-pending {
  color: #ffdd5c !important;
}

.detail-btn {
  margin-top: 8px;
  padding: 0;
}

/* ==================== 弹窗样式优化（字体更亮） ==================== */
:deep(.el-dialog) {
  background: rgba(0, 15, 40, 0.95);
  border: 1px solid #0099ff;
  border-radius: 16px;
  box-shadow: 0 0 30px rgba(0, 153, 255, 0.3);
}

:deep(.el-dialog__header) {
  border-bottom: 1px solid rgba(0, 153, 255, 0.4);
  padding: 16px 20px;
}

:deep(.el-dialog__title) {
  color: #00ccff !important;
  font-size: 20px;
  font-weight: bold;
  letter-spacing: 1px;
}

:deep(.el-dialog__close) {
  color: #00ccff !important;
}

:deep(.el-dialog__close:hover) {
  color: #4aff7c !important;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

/* 概要信息区域 */
.summary-info {
  margin-bottom: 24px;
}

:deep(.el-descriptions) {
  background: transparent;
}

:deep(.el-descriptions__label) {
  background: rgba(0, 60, 120, 0.8) !important;
  color: #00ccff !important;
  font-weight: bold !important;
  font-size: 14px !important;
  border-color: rgba(0, 153, 255, 0.3) !important;
}

:deep(.el-descriptions__content) {
  background: rgba(0, 30, 60, 0.8) !important;
  color: #ffffff !important;
  font-weight: 500 !important;
  font-size: 14px !important;
  border-color: rgba(0, 153, 255, 0.3) !important;
}

/* 得分颜色 */
.pass {
  color: #4aff7c !important;
  font-weight: bold;
}

.fail {
  color: #ffa502 !important;
  font-weight: bold;
}

/* 答题详情区域 */
.questions-list h3 {
  color: #00ccff !important;
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(0, 153, 255, 0.3);
}

.question-item {
  background: rgba(0, 30, 60, 0.6);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  border-left: 4px solid #666;
}

.question-item.correct {
  border-left-color: #4aff7c;
}

.question-item.wrong {
  border-left-color: #ff4757;
}

.question-header {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
  font-size: 14px;
}

.q-num {
  color: #00ccff !important;
  font-weight: bold;
}

.q-type {
  color: #ffa502 !important;
  font-weight: 500;
}

.q-score {
  color: #aaddff !important;
}

.question-title {
  color: #ffffff !important;
  font-size: 15px;
  margin-bottom: 12px;
  line-height: 1.5;
}

.answer-info {
  background: rgba(0, 0, 0, 0.4);
  border-radius: 8px;
  padding: 12px;
  font-size: 14px;
}

.user-answer, .correct-answer, .remark {
  margin-bottom: 8px;
}

.user-answer:last-child, .correct-answer:last-child, .remark:last-child {
  margin-bottom: 0;
}

.label {
  color: #99ccff !important;
  margin-right: 8px;
}

.user-answer span:last-child {
  color: #ffffff !important;
  font-weight: 500;
}

.wrong-answer {
  color: #ff4757 !important;
  font-weight: bold;
}

.correct-answer span:last-child {
  color: #4aff7c !important;
  font-weight: bold;
}

.remark span:last-child {
  color: #ffa502 !important;
}

/* 滚动条 */
.detail-content {
  max-height: 60vh;
  overflow-y: auto;
}

.detail-content::-webkit-scrollbar {
  width: 6px;
}

.detail-content::-webkit-scrollbar-track {
  background: rgba(0, 40, 80, 0.5);
  border-radius: 3px;
}

.detail-content::-webkit-scrollbar-thumb {
  background: #00ccff;
  border-radius: 3px;
}

.detail-content::-webkit-scrollbar-thumb:hover {
  background: #4aff7c;
}

/* 按钮样式优化 */
:deep(.el-button.is-link) {
  color: #00ccff !important;
  font-weight: 500;
}

:deep(.el-button.is-link:hover) {
  color: #4aff7c !important;
}
</style>