const storage = require('../../utils/storage')

function formatCny(amount) {
  return `CNY ${Math.round(Number(amount || 0)).toLocaleString('en-US')}`
}

Page({
  data: {
    courseStats: [],
    todaySchedules: [],
    recentRecords: [],
    totalStudents: 0,
    totalRecords: 0,
    totalHours: '0.0',
    pendingFees: 'CNY 0.00'
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const stats = storage.getDashboardStats()
    const today = this.formatDate(new Date())
    const students = storage.getStudents()
    const schedules = storage.getSchedules()
    const records = storage.getRecords()
    const todaySchedules = schedules
      .filter(item => item.date === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
      .slice(0, 6)
      .map(item => {
        const student = students.find(s => s.id === item.studentId)
        const ct = storage.getCourseType(student ? student.courseType : 'raz')
        return {
          ...item,
          studentName: student ? student.name : 'Deleted Student',
          courseName: ct.name,
          color: ct.color
        }
      })
    const recentRecords = stats.recentRecords.map(item => ({
      ...item,
      studentName: item.student ? item.student.name : 'Deleted Student',
      courseName: item.courseType.name,
      activityTitle: 'Attendance Marked',
      activityMeta: `${item.courseType.name} • ${item.duration} min`
    }))
    const totalMinutes = records.reduce((sum, item) => sum + Number(item.duration || 0), 0)
    const purchasedFees = students.reduce((sum, student) => {
      return sum + Number(student.totalLessons || 0) * storage.getLessonPrice(student)
    }, 0)
    const collectedFees = records.reduce((sum, record) => {
      const student = students.find(item => item.id === record.studentId)
      return sum + storage.getLessonPrice(student)
    }, 0)
    this.setData({
      courseStats: stats.courseStats,
      todaySchedules,
      recentRecords,
      totalStudents: stats.totalStudents,
      totalRecords: stats.totalRecords,
      totalHours: (totalMinutes / 60).toFixed(1),
      pendingFees: formatCny(Math.max(0, purchasedFees - collectedFees))
    })
  },

  formatDate(date) {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  },

  onTapRecord(e) {
    const { studentid } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/student/detail/detail?id=${studentid}` })
  },

  onTapSchedule(e) {
    const { studentid } = e.currentTarget.dataset
    if (studentid) wx.navigateTo({ url: `/pages/student/detail/detail?id=${studentid}` })
  },

  onSeeAllSchedule() {
    wx.switchTab({ url: '/pages/schedule/index/index' })
  },

  onTapCourseCard(e) {
    const { coursekey } = e.currentTarget.dataset
    const app = getApp()
    app.globalData.filterCourse = coursekey
    wx.switchTab({ url: '/pages/student/list/list' })
  }
})
