Component({
  properties: {
    name: {
      type: String,
      value: 'dashboard'
    },
    tone: {
      type: String,
      value: 'blue'
    },
    size: {
      type: Number,
      value: 40
    }
  },

  data: {
    src: ''
  },

  lifetimes: {
    attached() {
      this.updateSrc()
    }
  },

  observers: {
    'name, tone': function () {
      this.updateSrc()
    }
  },

  methods: {
    updateSrc() {
      const name = this.properties.name || 'dashboard'
      const tone = this.properties.tone || 'blue'
      this.setData({ src: `/images/icons/${name}-${tone}.png` })
    }
  }
})
