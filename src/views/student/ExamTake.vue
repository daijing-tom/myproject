<template>
  <div class="exam-container" v-loading="loading">
    <div class="bg-gradient"></div>
    
    <div class="exam-wrapper">
      <!-- 顶部栏 -->
      <div class="header">
        <div class="exam-title">{{ examInfo.examName || '加载中...' }}</div>
        <div class="timer">
          <el-icon><Clock /></el-icon>
          <span :class="{ 'warning': timeLeft < 300 }">{{ formatTime(timeLeft) }}</span>
        </div>
      </div>

      <!-- 题目区域 -->
      <div class="content">
        <!-- 左侧导航 -->
        <div class="sidebar">
          <div class="sidebar-title">
            <span>题目列表</span>
            <span class="progress-badge">{{ answeredCount }}/{{ totalQuestions }}</span>
          </div>
          <div class="question-nav">
            <div 
              v-for="(q, idx) in allQuestions" 
              :key="q.id"
              class="nav-dot"
              :class="{
                'answered': isAnswered(q.id),
                'current': currentIndex === idx
              }"
              @click="scrollToQuestion(idx)"
            >
              {{ idx + 1 }}
            </div>
          </div>
        </div>

        <!-- 右侧题目 -->
        <div class="questions-area" ref="questionsArea">
          <div 
            v-for="(q, idx) in allQuestions" 
            :key="q.id"
            :ref="el => setRef(el, idx)"
            class="question-card"
          >
            <div class="question-header">
              <span class="question-type">{{ getTypeName(q.type) }}</span>
              <span class="question-score">{{ getQuestionScore(q.type) }}分</span>
            </div>
            
            <div class="question-text">
              <span class="q-num">{{ idx + 1 }}.</span>
              <span>{{ q.title }}</span>
            </div>

            <!-- 单选题 -->
            <div v-if="q.type === 1" class="options">
              <div 
                v-for="opt in ['A', 'B', 'C', 'D']" 
                :key="opt"
                v-show="q[`option${opt}`]"
                class="option"
                :class="{ active: userAnswers[q.id] === opt }"
                @click="selectAnswer(q.id, opt)"
              >
                <span class="opt-letter">{{ opt }}</span>
                <span>{{ q[`option${opt}`] }}</span>
              </div>
            </div>

            <!-- 多选题 -->
            <div v-if="q.type === 2" class="options">
              <div 
                v-for="opt in ['A', 'B', 'C', 'D']" 
                :key="opt"
                v-show="q[`option${opt}`]"
                class="option"
                :class="{ active: userAnswers[q.id]?.includes(opt) }"
                @click="toggleMulti(q.id, opt)"
              >
                <span class="opt-letter">{{ opt }}</span>
                <span>{{ q[`option${opt}`] }}</span>
              </div>
            </div>

            <!-- 判断题 -->
            <div v-if="q.type === 3" class="options row">
              <div 
                class="option judge"
                :class="{ active: userAnswers[q.id] === 'A' }"
                @click="selectAnswer(q.id, 'A')"
              >
                <span class="opt-letter">✓</span> 正确
              </div>
              <div 
                class="option judge"
                :class="{ active: userAnswers[q.id] === 'B' }"
                @click="selectAnswer(q.id, 'B')"
              >
                <span class="opt-letter">✗</span> 错误
              </div>
            </div>

            <!-- 简答题 -->
            <div v-if="q.type === 4">
              <el-input 
                type="textarea" 
                v-model="userAnswers[q.id]"
                :rows="4"
                placeholder="请输入答案..."
              />
            </div>
          </div>

          <!-- 提交按钮 -->
          <div class="submit-area">
            <el-button type="primary" size="large" @click="handleSubmit">提交试卷</el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Clock } from '@element-plus/icons-vue'
import { getExamDetail, submitExam } from '@/api/exam'

const route = useRoute()
const router = useRouter()

const examId = route.params.examId
const recordId = route.query.recordId

// 状态
const loading = ref(false)
const examInfo = ref({})
const allQuestions = ref([])
const userAnswers = ref({})
const timeLeft = ref(0)
const currentIndex = ref(0)
const questionsArea = ref(null)
let timer = null
const questionRefs = {}

// 计算属性
const answeredCount = computed(() => {
  return Object.values(userAnswers.value).filter(a => {
    if (!a) return false
    if (Array.isArray(a)) return a.length > 0
    return a.toString().trim() !== ''
  }).length
})

const totalQuestions = computed(() => allQuestions.value.length)

// 方法
const setRef = (el, idx) => {
  if (el) questionRefs[idx] = el
}

const isAnswered = (id) => {
  const a = userAnswers.value[id]
  if (!a) return false
  if (Array.isArray(a)) return a.length > 0
  return a.toString().trim() !== ''
}

const getTypeName = (type) => {
  const names = { 1: '单选题', 2: '多选题', 3: '判断题', 4: '简答题' }
  return names[type] || '未知'
}

const getQuestionScore = (type) => {
  const scores = {
    1: examInfo.value.radioScore || 0,
    2: examInfo.value.multipleScore || 0,
    3: examInfo.value.judgeScore || 0,
    4: examInfo.value.saqScore || 0
  }
  return scores[type] || 0
}

const selectAnswer = (questionId, answer) => {
  userAnswers.value[questionId] = answer
}

const toggleMulti = (id, opt) => {
  if (!userAnswers.value[id]) {
    userAnswers.value[id] = []
  }
  const idx = userAnswers.value[id].indexOf(opt)
  if (idx > -1) {
    userAnswers.value[id].splice(idx, 1)
  } else {
    userAnswers.value[id].push(opt)
  }
}

const scrollToQuestion = (idx) => {
  if (questionRefs[idx]) {
    questionRefs[idx].scrollIntoView({ behavior: 'smooth', block: 'start' })
    currentIndex.value = idx
  }
}

const formatTime = (seconds) => {
  if (!seconds && seconds !== 0) return '00:00'
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const startTimer = () => {
  if (timer) clearInterval(timer)
  timer = setInterval(() => {
    if (timeLeft.value <= 0) {
      clearInterval(timer)
      ElMessage.warning('考试时间到，自动交卷')
      handleSubmit()
    } else {
      timeLeft.value--
    }
  }, 1000)
}

// 加载考试数据
const loadData = async () => {
  loading.value = true
  try {
    const res = await getExamDetail(examId)
    console.log('考试详情:', res)
    
    if (res.code === 200) {
      const data = res.data
      
      examInfo.value = data.examInfo
      allQuestions.value = data.questions || []
      
      // 初始化答案
      allQuestions.value.forEach(q => {
        if (q.type === 2) {
          userAnswers.value[q.id] = []
        } else {
          userAnswers.value[q.id] = ''
        }
      })
      
      timeLeft.value = (examInfo.value.examTime || 60) * 60
      startTimer()
      
      ElMessage.success('加载成功')
    } else {
      ElMessage.error(res.msg || '加载失败')
    }
  } catch (error) {
    console.error('加载失败:', error)
    ElMessage.error('加载考试数据失败')
  } finally {
    loading.value = false
  }
}

// 提交试卷（改名为 handleSubmit 避免冲突）
const handleSubmit = async () => {
  try {
    await ElMessageBox.confirm('确定提交试卷吗？提交后无法修改', '提示', {
      confirmButtonText: '确定提交',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 组装答案
    const answers = []
    for (const [questionId, answer] of Object.entries(userAnswers.value)) {
      let answerStr = ''
      if (Array.isArray(answer)) {
        answerStr = answer.join(',')
      } else {
        answerStr = answer || ''
      }
      answers.push({
        questionId: parseInt(questionId),
        answer: answerStr
      })
    }
    
    const submitData = {
      recordId: parseInt(recordId),
      examId: parseInt(examId),
      answers: answers
    }
    console.log(submitData)
    const res = await submitExam(submitData)
    
    if (res.code === 200) {
      if (timer) clearInterval(timer)
      ElMessage.success('试卷提交成功！')
      router.push('/student/my-score')
    } else {
      ElMessage.error(res.msg || '提交失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('提交失败:', error)
      ElMessage.error('提交失败')
    }
  }
}

onMounted(() => {
  loadData()
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.exam-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f0c29, #302b63, #24243e);
  padding: 20px;
}

.exam-wrapper {
  max-width: 1400px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  background: rgba(255,255,255,0.05);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  margin-bottom: 20px;
  border: 1px solid rgba(255,255,255,0.1);
}

.exam-title {
  font-size: 24px;
  font-weight: bold;
  background: linear-gradient(135deg, #00d2ff, #3a7bd5);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.timer {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 28px;
  font-weight: bold;
  color: #00d2ff;
  font-family: monospace;
}

.timer .warning { color: #ff4757; }

.content {
  display: flex;
  gap: 20px;
}

.sidebar {
  width: 280px;
  background: rgba(255,255,255,0.05);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 20px;
  border: 1px solid rgba(255,255,255,0.1);
  height: fit-content;
  position: sticky;
  top: 20px;
}

.sidebar-title {
  display: flex;
  justify-content: space-between;
  padding-bottom: 15px;
  margin-bottom: 15px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  font-weight: bold;
  color: #fff;
}

.progress-badge {
  background: #00d2ff;
  padding: 2px 8px;
  border-radius: 20px;
  font-size: 12px;
}

.question-nav {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}

.nav-dot {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.1);
  border-radius: 12px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  color: #aaa;
  transition: all 0.2s;
}

.nav-dot:hover { background: rgba(0,210,255,0.3); color: #fff; }
.nav-dot.answered { background: #00d2ff; color: #fff; }
.nav-dot.current { background: #ff4757; color: #fff; transform: scale(1.05); }

.questions-area {
  flex: 1;
  max-height: calc(100vh - 140px);
  overflow-y: auto;
  padding-right: 10px;
}

.question-card {
  background: rgba(255,255,255,0.05);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 25px;
  margin-bottom: 20px;
  border: 1px solid rgba(255,255,255,0.1);
}

.question-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.question-type {
  background: rgba(0,210,255,0.2);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  color: #00d2ff;
}

.question-score { color: #ffa502; font-size: 14px; }

.question-text {
  font-size: 18px;
  color: #fff;
  margin-bottom: 20px;
  line-height: 1.5;
}

.q-num {
  color: #00d2ff;
  font-weight: bold;
  margin-right: 10px;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.options.row {
  flex-direction: row;
  gap: 20px;
}

.option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: rgba(255,255,255,0.05);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  color: #ddd;
}

.option:hover { background: rgba(0,210,255,0.1); transform: translateX(5px); }
.option.active { background: rgba(0,210,255,0.2); border: 1px solid #00d2ff; color: #fff; }

.opt-letter {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.1);
  border-radius: 8px;
  font-weight: bold;
  color: #00d2ff;
}

.option.active .opt-letter { background: #00d2ff; color: #000; }

.option.judge { flex: 1; justify-content: center; }

.submit-area {
  text-align: center;
  padding: 30px 0;
}

:deep(.el-textarea__inner) {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  color: #fff;
}

:deep(.el-textarea__inner:focus) {
  border-color: #00d2ff;
}

.questions-area::-webkit-scrollbar { width: 6px; }
.questions-area::-webkit-scrollbar-track { background: rgba(255,255,255,0.05); border-radius: 3px; }
.questions-area::-webkit-scrollbar-thumb { background: #00d2ff; border-radius: 3px; }
</style>