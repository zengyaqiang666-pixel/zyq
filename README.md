# 灶边搭子

双击 `start.cmd` 启动，也可以在这个文件夹用 Node.js 22 或更新版本运行 `node server.mjs`，再打开 `http://127.0.0.1:4317/`。

首页可点击「试试胡萝卜、丝瓜和排骨」，再补一句「大概 350 克，两个人吃，有盐」。打开汤的菜谱，跟做到第三步时可以播放火候动画并启动计时。

内置 35 道菜，支持按菜名和主料查找，也支持中文数量、克、斤和公斤。推荐用本地规则核对用量。「查菜谱」里的节日菜单按北京时间推荐最近的节日。详情与跟做显示用量、火候和时间，部分菜谱提供实拍成品图或视频。「灶边小圈」的博主推荐可打开原帖与对应站内菜谱。页面右下角的小精灵可以拖动，轻点打开对话窗，能继续追问做法。收藏、小精灵的位置和跟做进度保存在当前浏览器，帖子与评论由服务端保存在 `data/circle.json`。服务默认监听本机地址。

同一可信局域网里的家人可以共用一个小圈。在启动前把 `ZAOBIAN_HOST` 设置为这台电脑的局域网 IP，其他人使用相同的 IP 和端口访问。发帖用填写的昵称来区分，适合在熟人之间试用。

可给「请搭子提建议」配置语言模型。启动服务前设置 `ZAOBIAN_MODEL_ENDPOINT`（兼容 Chat Completions 的完整接口地址）、`ZAOBIAN_MODEL` 和服务端需要的 `ZAOBIAN_MODEL_KEY`。发起这项功能时才会把该次提问发给配置的服务。

## 开启小精灵的 DeepSeek 对话

1. 在 [DeepSeek 开放平台](https://platform.deepseek.com/api_keys) 创建 API 密钥。
2. 将 `.env.example` 复制为 `.env`，把密钥填在 `DEEPSEEK_API_KEY=` 后面。也可以在启动服务前设置同名环境变量。
3. 重启服务，轻点小精灵并发送问题。小精灵发起的对话会将当前问题和最多三轮近期小精灵对话发送给 DeepSeek。

缺少密钥或服务暂时不可用时，应用会继续提供站内菜谱和用量建议。

## 部署

部署到支持 Node.js 22 或更新版本的 Web 服务，启动命令为 `node server.mjs`，无需构建前端或安装依赖。平台提供 `PORT` 时，应用会监听 `0.0.0.0` 上的该端口。健康检查路径为 `/api/health`。

- 在部署平台的环境变量中设置 `DEEPSEEK_API_KEY`。部署平台提供 `PORT` 时，DeepSeek 默认每天最多调用 60 次，可用 `ZAOBIAN_DEEPSEEK_DAILY_LIMIT` 调整。达到上限后仍可使用站内菜谱和食材推荐。
- 将 `ZAOBIAN_DATA` 指向持久化目录，保存小圈帖子、评论和每日调用计数。当前文件存储适合单实例部署。
- 手机和电脑使用部署平台提供的同一个 HTTPS 地址。小圈内容可跨设备浏览。收藏和跟做进度保存在各自的浏览器。

## 菜谱热量

菜谱卡片显示每份估算热量。详情同时显示每份和整道菜的热量、蛋白质、碳水和脂肪。用量基于站内菜谱，参考 [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets/) 和具体产品的包装数据。单位大小、食材的可食比例和用油量均按菜谱详情里的说明估算。

在 `recipes.mjs` 中扩充菜谱，在 `cooking-steps.mjs` 中维护分步用量和火候。分步示意图在 `public/media/steps/`。`video.src` 指向 `public/media/` 里的 WebM 或 MP4，`video.start` 和 `video.end` 可指定对应片段的秒数。使用 `video.href` 可关联外部教学的整片。

`recipe-media.mjs` 按菜谱 ID 登记本地图片、照片署名和博主原帖。原帖链接是人工选入的参考做法。小红书、微博和抖音的搜索按钮按菜名打开相应平台。照片版权信息显示在菜谱详情底部。旧汤品素材 `soup.jpg` 来自 [金 运的 Unsplash 照片](https://unsplash.com/photos/a-bowl-of-soup-with-carrots-and-parsley-hM6xld1IBrk)。
