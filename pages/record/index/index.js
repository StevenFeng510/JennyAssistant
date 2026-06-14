const storage = require('../../../utils/storage')

function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

Page({
  data: {
    mode: 'overview',
    students: [],
    recordCards: [],
    studentOptions: [],
    selectedStudentIndex: 0,
    targetStudent: null,
    ct: null,
    date: '',
    duration: 45,
    lessonNumber: 1,
    content: ''
  },

  onShow() {
    const date = formatDate(new Date())
    const app = getApp()
    const quickRecord = app.globalData.quickRecord

    if (quickRecord && quickRecord.studentId) {
      // Quick entry from student detail.
      const student = storage.getStudent(quickRecord.studentId)
      if (student) {
        const ct = storage.getCourseType(student.courseType)
        const records = storage.getStudentRecords(student.id)
        this.setData({
          mode: 'quick',
          targetStudent: student,
          ct,
          date,
          lessonNumber: records.length + 1,
          content: ''
        })
      }
      app.globalData.quickRecord = null
    } else {
      // Overview mode
      const students = storage.getStudents()
      const studentOptions = students.map(s => s.name)
      const recordCards = students.map(student => {
        const records = storage.getStudentRecords(student.id)
        const totalHours = (student.totalLessons * (student.lessonDuration || 60) / 60).toFixed(1)
        const consumedHours = (records.reduce((sum, item) => sum + Number(item.duration || 0), 0) / 60).toFixed(1)
        return {
          ...student,
          totalHours,
          consumedLessons: records.length,
          consumedHours
        }
      })
      let ct = storage.getCourseType(students.length > 0 ? students[0].courseType : 'raz')
      let lessonNumber = 1
      if (students.length > 0) {
        const records = storage.getStudentRecords(students[0].id)
        lessonNumber = records.length + 1
      }
      this.setData({
        mode: 'overview',
        students, studentOptions, recordCards,
        selectedStudentIndex: 0,
        ct, date, lessonNumber,
        content: ''
      })
    }
  },

  onStudentChange(e) {
    const idx = Number(e.detail.value)
    const student = this.data.students[idx]
    const ct = storage.getCourseType(student.courseType)
    const records = storage.getStudentRecords(student.id)
    this.setData({
      selectedStudentIndex: idx,
      ct,
      lessonNumber: records.length + 1
    })
  },

  onDateChange(e) {
    this.setData({ date: e.detail.value })
  },

  onDurationChange(e) {
    this.setData({ duration: Number(e.detail.value) || 45 })
  },

  onLessonChange(e) {
    this.setData({ lessonNumber: Number(e.detail.value) || 1 })
  },

  onContentInput(e) {
    this.setData({ content: e.detail.value })
  },

  onSave() {
    const { mode, targetStudent, students, selectedStudentIndex,
            date, duration, lessonNumber, content } = this.data

    const student = mode === 'quick' ? targetStudent : students[selectedStudentIndex]
    if (!student) {
      wx.showToast({ title: 'Select a student', icon: 'none' })
      return
    }

    storage.addRecord(student.id, date, duration, lessonNumber, content)
    wx.showToast({ title: 'Record saved', icon: 'success' })
    setTimeout(() => {
      if (mode === 'quick') {
        wx.switchTab({ url: '/pages/student/list/list' })
      } else {
        this.setData({ content: '', lessonNumber: lessonNumber + 1 })
      }
    }, 800)
  },

  onTapCard(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/student/detail/detail?id=${id}` })
  },

  onCreateRecord() {
    if (this.data.students.length === 0) {
      wx.showToast({ title: 'Add a student first', icon: 'none' })
      return
    }
    this.setData({ mode: 'normal' })
  },

  onBackOverview() {
    this.setData({ mode: 'overview' })
    this.onShow()
  }
})
