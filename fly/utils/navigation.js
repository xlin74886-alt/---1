/**
 * 导航工具类
 * 提供统一的页面跳转方法
 */
class Navigation {
  
  /**
   * 跳转到标签页
   * @param {string} url - 页面路径
   * @param {Function} fail - 失败回调
   */
  static switchTab(url, fail) {
    uni.switchTab({
      url,
      fail: (err) => {
        console.error('标签页跳转失败:', err)
        if (fail) fail(err)
        else {
          uni.showToast({
            title: '页面跳转失败',
            icon: 'none'
          })
        }
      }
    })
  }
  
  /**
   * 普通页面跳转
   * @param {string} url - 页面路径
   * @param {Function} fail - 失败回调
   */
  static navigateTo(url, fail) {
    uni.navigateTo({
      url,
      fail: (err) => {
        console.error('页面跳转失败:', err)
        if (fail) fail(err)
        else {
          uni.showToast({
            title: '页面跳转失败',
            icon: 'none'
          })
        }
      }
    })
  }
  
  /**
   * 重定向跳转（关闭当前页面）
   * @param {string} url - 页面路径
   * @param {Function} fail - 失败回调
   */
  static redirectTo(url, fail) {
    uni.redirectTo({
      url,
      fail: (err) => {
        console.error('页面重定向失败:', err)
        if (fail) fail(err)
        else {
          uni.showToast({
            title: '页面跳转失败',
            icon: 'none'
          })
        }
      }
    })
  }
  
  /**
   * 重启应用到指定页面
   * @param {string} url - 页面路径
   * @param {Function} fail - 失败回调
   */
  static reLaunch(url, fail) {
    uni.reLaunch({
      url,
      fail: (err) => {
        console.error('应用重启失败:', err)
        if (fail) fail(err)
        else {
          uni.showToast({
            title: '页面跳转失败',
            icon: 'none'
          })
        }
      }
    })
  }
  
  /**
   * 返回上一页
   * @param {number} delta - 返回的页面数
   */
  static navigateBack(delta = 1) {
    uni.navigateBack({
      delta
    })
  }
  
  /**
   * 跳转到首页
   */
  static goHome() {
    this.switchTab('/pages/index/index')
  }
  
  /**
   * 跳转到任务页面
   * @param {string} filter - 筛选条件
   */
  static goToTasks(filter = '') {
    if (filter) {
      this.navigateTo(`/pages/tasks/tasks?filter=${filter}`)
    } else {
      this.switchTab('/pages/tasks/tasks')
    }
  }
  
  /**
   * 跳转到消息页面
   */
  static goToMessages() {
    this.switchTab('/pages/messages/messages')
  }
  
  /**
   * 跳转到个人中心
   */
  static goToProfile() {
    this.switchTab('/pages/profile/profile')
  }
  
  /**
   * 跳转到任务详情
   * @param {string|number} taskId - 任务ID
   */
  static goToTaskDetail(taskId) {
    this.navigateTo(`/pages/task-detail/task-detail?id=${taskId}`)
  }
  
  /**
   * 跳转到设置页面
   */
  static goToSettings() {
    this.navigateTo('/pages/settings/settings')
  }
  
  /**
   * 跳转到风场管理
   */
  static goToWindfield() {
    this.navigateTo('/pages/windfield/windfield')
  }
  
  /**
   * 跳转到登录页面
   */
  static goToLogin() {
    this.reLaunch('/pages/login/login')
  }
  
  /**
   * 带参数的页面跳转
   * @param {string} path - 页面路径
   * @param {object} params - 参数对象
   * @param {string} type - 跳转类型 navigate|switch|redirect|relaunch
   */
  static goWithParams(path, params = {}, type = 'navigate') {
    let url = path
    const queryString = Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&')
    
    if (queryString) {
      url += `?${queryString}`
    }
    
    switch (type) {
      case 'switch':
        this.switchTab(url)
        break
      case 'redirect':
        this.redirectTo(url)
        break
      case 'relaunch':
        this.reLaunch(url)
        break
      default:
        this.navigateTo(url)
    }
  }
  
  /**
   * 检查登录状态并跳转
   * @param {string} targetUrl - 目标页面
   * @param {string} type - 跳转类型
   */
  static checkLoginAndGo(targetUrl, type = 'navigate') {
    const isLogin = uni.getStorageSync('isLogin')
    if (!isLogin) {
      this.goToLogin()
      return false
    }
    
    switch (type) {
      case 'switch':
        this.switchTab(targetUrl)
        break
      case 'redirect':
        this.redirectTo(targetUrl)
        break
      case 'relaunch':
        this.reLaunch(targetUrl)
        break
      default:
        this.navigateTo(targetUrl)
    }
    return true
  }
}

export default Navigation 