// 仅供未来服务端业务请求显式调用；不属于当前静态发布资源。
export async function completeLessonModel(runtimeServices, messages, options = {}) {
  const { maxTokens, timeoutMs, signal } = options;
  const result = await runtimeServices.chatCompletion({
    messages,
    ...(maxTokens === undefined ? {} : { maxTokens }),
    ...(timeoutMs === undefined ? {} : { timeoutMs }),
    ...(signal === undefined ? {} : { signal })
  });
  return result.content;
}
