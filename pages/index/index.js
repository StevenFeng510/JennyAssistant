const storage = require('../../utils/storage')

Page({
  data: {
    courseStats: [],
    recentRecords: [],
    totalStudents: 0,
    totalRecords: 0
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const stats = storage.getDashboardStats()
    this.setData({
      courseStats: stats.courseStats,
      recentRecords: stats.recentRecords,
      totalStudents: stats.totalStudents,
      totalRecords: stats.totalRecords
    })
  },

  onTapRecord(e) {
    const { studentid } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/student/detail/detail?id=${studentid}` })
  },

  onTapCourseCard(e) {
    const { coursekey } = e.currentTarget.dataset
    const app = getApp()
    app.globalData.filterCourse = coursekey
    wx.switchTab({ url: '/pages/student/list/list' })
  }
})
