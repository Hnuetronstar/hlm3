<!-- RDFZ lesson integration -->
# 本课件接入说明

本仓库采用 class 模式的纯静态免构建发布，schoolData=true、bridge=false、useRuntime=false。实际入口是 index.html；只发布 assets、data/script.json 和 lesson-identity.js，不发布本说明或 integration 目录。没有 package.json、构建脚本或服务端启动入口，也无需新增这些文件。

## 教学流程与资源

入口引用现有编译后的 assets/index-DMjs2WTU.js 和 assets/index-DxS1lSom.css。应用读取 ./data/script.json，并按句序读取 ./assets/frames/0000.jpg 至 0132.jpg。静态核对得到 11 幕、133 句，全部对应帧图均存在；CSS 无额外 URL 资源。只有一个 HTML，没有业务跨页导航。按实际 index.html 文件 URL 打开，资源相对该 HTML 解析；教师挂载前缀也由相对引用保留。不依赖目录首页重定向。

保留轻触开始、逐句推进、打字效果、键盘推进和结束返回封面。当前没有账号、教师界面、受保护提交、个人存储或模型请求，不新增登录按钮，不在加载、翻页或结束时请求登录，也不创建后台数据。

## 宿主登录预留入口

lesson-identity.js 是单独发布的浏览器模块，当前教学入口无需加载它。未来确有按身份提交业务时，可从业务模块相对于自身位置导入，例如根目录业务模块使用：

```js
import {
  getIdentity, refreshIdentity, requestLessonLogin, subscribeIdentity
} from './lesson-identity.js';

submitButton.addEventListener('click', async () => {
  const identity = getIdentity();
  if (!identity.confirmed || !identity.student) {
    requestLessonLogin();
    return;
  }
  // 在此调用真实业务 API；服务端必须独立校验身份及权限。
});
```

requestLessonLogin 只应由用户主动点击或原有受保护操作调用，每次操作调用一次；它在当前 frameElement 派发 rdfz:lesson-identity。取消登录后保持页面，用户可继续匿名阅读，登录后自行再次提交，不自动重放操作。

模块导入时先监听宿主快照，再读取当前课件根下的 _identity。根路径由模块自身 URL 解析，不依赖入口是否带尾斜杠，并保留教师挂载前缀。getIdentity() 返回 {confirmed, student}；需要重新确认时 await refreshIdentity()。身份读取失败时 confirmed=false，不能进行受保护操作。

消息监听同时校验父窗口与同源，按身份字段值去重。首次快照和后续切换均重新确认身份；旧请求会被取消，迟到结果会被丢弃，退出或切换时立即清除原身份。模块不会刷新 iframe，也不会因快照或身份请求打开登录框。未来业务须通过 subscribeIdentity 清空旧用户数据、取消自己的旧请求，并在读取结果时核对当前身份。浏览器身份快照不构成服务端授权；新增提交业务必须由服务端 context.student/context.teacher 校验权限，并使用 context.dataScope.dataRoot 隔离数据。

## 模型预留入口

当前没有模型业务。integration/model-example.mjs 是不发布到浏览器的独立服务端示例，封装 runtimeServices.chatCompletion，输入采用 messages、maxTokens、timeoutMs、signal，返回 result.content。

未来启用模型时，需要另外实现服务端桥接、配置 service 配方并打包官方 rdfz-runtime/server.cjs。在 startLessonApplication 的真实业务请求处理函数内，完成鉴权后调用：

```js
const content = await completeLessonModel(
  runtimeServices,
  [{ role: 'user', content: '请解释这句课文。' }],
  { maxTokens: 512, signal: request.signal }
);
```

模型由平台选择，不配置供应商密钥。图像消息内容项采用 {type:'image', image:{data,mimeType}}。必须在有效请求内等待模型完成，不能保存 runtimeServices 供响应结束后的任务复用。当前静态配方不会加载 SDK 或发起模型请求。

## 检查范围

本次仅进行了文件读取、全文调用点搜索和资源清单核对；未运行仓库脚本、安装依赖、执行构建或进行浏览器交互测试。没有修改原成品及依赖。
