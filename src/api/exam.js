// src/api/exam.js
import request from './request'

// 获取考试列表
export function getExamList() {
    return request.get('/exam/list')
}

// 获取考试详情
export function getExamDetail(id) {
    return request.get(`/exam/detail/${id}`)
}

// 开始考试
export function startExam(examId) {
    return request.get(`/exam/start/${examId}`)
}
// 提交考试答案
export const submitExam = (data) => {
  return request({
    url: '/exam/submit',
    method: 'post',
    data: data
  })
}