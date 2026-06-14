const storage = require('../../../utils/storage')

Page({
  data: {
    student: null,
    ct: null,
    consumed: 0,
    remaining: 0,
    progress: 0,
    records: [],
    progressPercent: 0,
    showEditModal: false,
    editName: '',
    editTotalLessons: 0,
    editLessonPrice: 120,
    showEditRecordModal: false,
    editRecordId: '',
    editRecordDate: '',
    editRecordDuration: 45,
    editRecordContent: ''
  },

  onLoad(options) {
    this.setData({ studentId: options.id })
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const student = storage.getStudent(this.data.studentId)
    if (!student) {
      wx.showToast({ title: 'Student not found', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 800)
      return
    }
    const ct = storage.getCourseType(student.courseType)
    const records = storage.getStudentRecords(student.id)
      .sort((a, b) => b.createdAt - a.createdAt)
    const consumed = records.length
    const remaining = student.totalLessons - consumed
    const progress = student.totalLessons > 0 ? consumed / student.totalLessons : 0
    const progressPercent = Math.round(progress * 100)

    this.setData({
      student, ct, records, consumed, remaining, progress, progressPercent
    })
    wx.setNavigationBarTitle({ title: student.name })
  },

  onRecordLesson() {
    const app = getApp()
    app.globalData.quickRecord = {
      studentId: this.data.studentId,
      mode: 'quick'
    }
    wx.switchTab({ url: '/pages/record/index/index' })
  },

  // Edit student information.
  onEditStudent() {
    this.setData({
      showEditModal: true,
      editName: this.data.student.name,
      editTotalLessons: this.data.student.totalLessons,
      editLessonPrice: storage.getLessonPrice(this.data.student)
    })
  },

  onCloseEditModal() {
    this.setData({ showEditModal: false })
  },

  onEditNameInput(e) {
    this.setData({ editName: e.detail.value })
  },

  onEditLessonsMinus() {
    if (this.data.editTotalLessons > 1) {
      this.setData({ editTotalLessons: this.data.editTotalLessons - 1 })
    }
  },

  onEditLessonsPlus() {
    this.setData({ editTotalLessons: this.data.editTotalLessons + 1 })
  },

  onEditPriceInput(e) {
    this.setData({ editLessonPrice: Number(e.detail.value) || 0 })
  },

  onEditPriceMinus() {
    if (this.data.editLessonPrice > 10) {
      this.setData({ editLessonPrice: this.data.editLessonPrice - 10 })
    }
  },

  onEditPricePlus() {
    this.setData({ editLessonPrice: this.data.editLessonPrice + 10 })
  },

  onSaveEdit() {
    const trimmed = this.data.editName.trim()
    if (!trimmed) {
      wx.showToast({ title: 'Name is required', icon: 'none' })
      return
    }
    if (this.data.editLessonPrice <= 0) {
      wx.showToast({ title: 'Enter lesson price', icon: 'none' })
      return
    }
    storage.updateStudent(this.data.studentId, {
      name: trimmed,
      totalLessons: this.data.editTotalLessons,
      lessonPrice: this.data.editLessonPrice
    })
    this.setData({ showEditModal: false })
    this.loadData()
    wx.showToast({ title: 'Saved', icon: 'success' })
  },

  // Edit lesson record.
  onEditRecord(e) {
    const { index } = e.currentTarget.dataset
    const record = this.data.records[index]
    this.setData({
      showEditRecordModal: true,
      editRecordId: record.id,
      editRecordDate: record.date,
      editRecordDuration: record.duration,
      editRecordContent: record.content
    })
  },

  onCloseEditRecordModal() {
    this.setData({ showEditRecordModal: false })
  },

  onEditRecordDate(e) {
    this.setData({ editRecordDate: e.detail.value })
  },

  onEditRecordDurationInput(e) {
    this.setData({ editRecordDuration: Number(e.detail.value) || 45 })
  },

  onEditRecordContentInput(e) {
    this.setData({ editRecordContent: e.detail.value })
  },

  onSaveEditRecord() {
    const { editRecordId, editRecordDate, editRecordDuration, editRecordContent } = this.data
    const records = storage.getRecords()
    const idx = records.findIndex(r => r.id === editRecordId)
    if (idx !== -1) {
      records[idx].date = editRecordDate
      records[idx].duration = editRecordDuration
      records[idx].content = editRecordContent
      storage.saveRecords(records)
    }
    this.setData({ showEditRecordModal: false })
    this.loadData()
    wx.showToast({ title: 'Saved', icon: 'success' })
  },

  onDeleteRecord(e) {
    const { id } = e.currentTarget.dataset
    const that = this
    wx.showModal({
      title: 'Delete Record',
      content: 'This will restore the lesson credit. Continue?',
      success(res) {
        if (res.confirm) {
          storage.deleteRecord(id)
          that.loadData()
          wx.showToast({ title: 'Deleted', icon: 'success' })
        }
      }
    })
  },

  onDeleteStudent() {
    const that = this
    wx.showModal({
      title: 'Delete Student',
      content: 'Delete this student and all lesson records? This cannot be undone.',
      confirmColor: '#FF3B30',
      success(res) {
        if (res.confirm) {
          storage.deleteStudent(that.data.studentId)
          wx.showToast({ title: 'Deleted', icon: 'success' })
          setTimeout(() => wx.navigateBack(), 800)
        }
      }
    })
  }
})
