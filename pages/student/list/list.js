const storage = require('../../../utils/storage')

Page({
  data: {
    students: [],
    filteredStudents: [],
    courseTypes: storage.COURSE_TYPES,
    selectedCourse: '',
    searchText: ''
  },

  onShow() {
    const app = getApp()
    if (app.globalData.filterCourse) {
      this.setData({ selectedCourse: app.globalData.filterCourse })
      app.globalData.filterCourse = null
    }
    this.loadData()
  },

  loadData() {
    const students = storage.getStudents()
    this.setData({ students }, () => this.filterStudents())
  },

  onCourseTap(e) {
    const key = e.currentTarget.dataset.key
    this.setData({
      selectedCourse: this.data.selectedCourse === key ? '' : key
    }, () => this.filterStudents())
  },

  onSearchInput(e) {
    this.setData({ searchText: e.detail.value }, () => this.filterStudents())
  },

  filterStudents() {
    let result = this.data.students
    if (this.data.selectedCourse) {
      result = result.filter(s => s.courseType === this.data.selectedCourse)
    }
    if (this.data.searchText) {
      const q = this.data.searchText.toLowerCase()
      result = result.filter(s => s.name.toLowerCase().includes(q))
    }
    result = result.map(s => {
      const ct = storage.getCourseType(s.courseType)
      const records = storage.getStudentRecords(s.id)
      const consumed = records.length
      const remaining = s.totalLessons - consumed
      const progress = s.totalLessons > 0 ? consumed / s.totalLessons : 0
      const levels = ['Beginner', 'Intermediate', 'Advanced']
      const grade = 9 + (s.name.length % 4)
      const lastSeen = records.length > 0 ? records[records.length - 1].date : 'No records'
      return {
        ...s,
        ct,
        consumed,
        remaining,
        progress,
        level: levels[s.name.length % levels.length],
        grade: `Grade ${grade}`,
        lastSeen,
        online: consumed % 2 === 0
      }
    })
    this.setData({ filteredStudents: result })
  },

  onTapStudent(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/student/detail/detail?id=${id}` })
  },

  onAddStudent() {
    wx.navigateTo({ url: '/pages/student/add/add' })
  }
})
