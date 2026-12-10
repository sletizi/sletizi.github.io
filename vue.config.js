module.exports = {
  // le sourcemap pesavano ~12 MB sul sito pubblicato
  productionSourceMap: false,

  chainWebpack: config => {
    config.module
      .rule('vue')
      .use('vue-loader')
        .loader('vue-loader')
        .tap(options => {
          // modify the options...
          return options
        })
  },
  "transpileDependencies": [
    "vuetify"
  ]
}
