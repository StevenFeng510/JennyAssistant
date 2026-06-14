const storage = require('../../../utils/storage')

Page({
  data: {
    name: '',
    courseTypes: storage.COURSE_TYPES,
    selectedCourseIndex: 0,
    totalLessons: 20,
    lessonDuration: 60,
    lessonPrice: 120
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

  onPriceInput(e) {
    this.setData({ lessonPrice: Number(e.detail.value) || 0 })
  },

  onPriceMinus() {
    if (this.data.lessonPrice > 10) {
      this.setData({ lessonPrice: this.data.lessonPrice - 10 })
    }
  },

  onPricePlus() {
    this.setData({ lessonPrice: this.data.lessonPrice + 10 })
  },

  formatDuration(min) {
    const h = Math.floor(min / 60)
    const m = min % 60
    if (h > 0 && m > 0) return h + 'h ' + m + 'm'
    if (h > 0) return h + 'h'
    return m + 'm'
  },

  onSave() {
    const { name, selectedCourseIndex, courseTypes, totalLessons, lessonDuration, lessonPrice } = this.data
    const trimmed = name.trim()
    if (!trimmed) {
      wx.showToast({ title: 'Enter student name', icon: 'none' })
      return
    }
    if (lessonPrice <= 0) {
      wx.showToast({ title: 'Enter lesson price', icon: 'none' })
      return
    }
    storage.addStudent(trimmed, courseTypes[selectedCourseIndex].key, totalLessons, lessonDuration, lessonPrice)
    wx.showToast({ title: 'Student added', icon: 'success' })
    setTimeout(() => wx.navigateBack(), 800)
  }
})
