# 小厨搭 - 情侣点菜助手

一个专为情侣设计的家庭点菜 Web 应用，支持菜单库管理、随机抽取、本周排期、采购清单等功能。

## 功能特性

- **菜单库**：管理家常菜品，支持添加/编辑/删除，包含菜名、分类、食材、难度等信息
- **随机抽取**：带转盘动画的随机点菜，支持按分类筛选
- **本周排期**：可视化安排一周的菜品计划
- **采购清单**：根据排期自动生成购物清单，支持勾选已购
- **图片支持**：菜品图片上传、预览、存储
- **离线访问**：PWA 支持，可安装到手机主屏幕
- **移动优先**：专为手机端优化的响应式设计

## 技术栈

- 纯 HTML/CSS/JavaScript
- LocalStorage 数据持久化
- PWA（渐进式 Web 应用）
- Service Worker 离线缓存
- 响应式设计（移动端优先）

## 部署到 GitHub Pages

1. 将本仓库上传到 GitHub
2. 进入仓库 Settings → Pages
3. 选择分支（如 main）和根目录
4. 访问 `https://<username>.github.io/<repo-name>/`

详细部署指南见 [deploy_to_github.md](./deploy_to_github.md)

## 本地运行

直接双击 `index.html` 或在本地服务器中打开：

```bash
# 使用 Python 简单 HTTP 服务器
python -m http.server 8000
```

## 手机安装

1. 用手机浏览器打开应用
2. 点击"添加到主屏幕"（Android Chrome）或"分享 → 添加到主屏幕"（iOS Safari）
3. 应用将像原生 App 一样运行

## 项目结构

```
cooking-app/
├── index.html          # 主页面
├── style.css          # 样式文件
├── app.js             # 应用逻辑
├── manifest.json      # PWA 清单
├── service-worker.js  # 离线缓存
├── icon-192.png       # 应用图标
├── icon-512.png       # 应用图标
├── .nojekyll          # GitHub Pages 配置
├── deploy_to_github.md # 部署指南
├── apk_build_guide.md # APK 打包指南
└── qrcode.png         # 访问二维码
```

## 许可证

MIT License