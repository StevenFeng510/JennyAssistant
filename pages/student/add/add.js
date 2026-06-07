const storage = require('../../../utils/storage')

Page({
  data: {
    name: '',
    courseTypes: storage.COURSE_TYPES,
    selectedCourseIndex: 0,
    totalLessons: 20,
    lessonDuration: 60
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value })
  },

  onCourseTap(e) {
    this.setData({ selectedCourseIndex: Number(e.currentTarget.dataset.index) })
  },

  onCourseChange(e) {
    this.setData({ selectedCourseIndex: Number(e.detail.value) })
  },

  onLessonChange(e) {
    this.setData({ totalLessons: Number(e.detail.value) || 20 })
  },

  onMinus() {
    if (this.data.totalLessons > 1) {
      this.setData({ totalLessons: this.data.totalLessons - 1 })
    }
  },

  onPlus() {
    this.setData({ totalLessons: this.data.totalLessons + 1 })
  },

  onDurationMinus() {
    if (this.data.lessonDuration > 30) {
      this.setData({ lessonDuration: this.data.lessonDuration - 30 })
    }
  },

  onDurationPlus() {
    if (this.data.lessonDuration < 240) {
      this.setData({ lessonDuration: this.data.lessonDuration + 30 })
    }
  },

  formatDuration(min) {
    const h = Math.floor(min / 60)
    const m = min % 60
    if (h > 0 && m > 0) return h + '小时' + m + '分钟'
    if (h > 0) return h + '小时'
    return m + '分钟'
  },

  onSave() {
    const { name, selectedCourseIndex, courseTypes, totalLessons, lessonDuration } = this.data
    const trimmed = name.trim()
    if (!trimmed) {
      wx.showToast({ title: '请输入学生姓名', icon: 'none' })
      return
    }
    storage.addStudent(trimmed, courseTypes[selectedCourseIndex].key, totalLessons, lessonDuration)
    wx.showToast({ title: '添加成功', icon: 'success' })
    setTimeout(() => wx.navigateBack(), 800)
  }
})
