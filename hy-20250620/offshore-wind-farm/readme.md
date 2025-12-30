# 使用说明

> 本项目使用 typescript 开发，项目使用 gulp 打包js文件，所有源码在 `src` 中，打包完成后可以直接拿 `dist` 目录下资源部署静态 web 项目。
1. 准备工作
   + 需要先安装 nodejs [https://nodejs.org](https://nodejs.org)
   + 在项目目录下，命令行运行`npm install`，安装依赖包
2. 如何打包？
   + 开发：运行 `npm run pack` 打包未混淆的js，这个时候修改 src 中的代码就会自动重新打包，无需每次修改都重新运行
   + 部署：运行 `npm run min` 打包混淆的js
3. 如何在编辑器中编辑资源？
   + 在编辑器服务端配置文件 `server/config.ini`, 配置一个新实例指向 `dist/storage`，分别修改名称（中括号中的）、端口（port）、资源路径(storageDir)，前两者不可与其它实例重复，资源路径使用项目 `dist/storage` 绝对路径即可
4. 开发预览
   + 可以使用`http`服务器访问，如装了`nodejs`后可以使用`http-server`访问
  
# 配置说明
> 在 dist/htconfig.js 文件中进行项目配置，主要配置项在`Project`属性下，主要配置属性如下
* baseURL：接口请求基础路径
  



