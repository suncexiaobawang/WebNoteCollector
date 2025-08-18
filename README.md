# WebNoteCollector 网页笔记收集器

> 一个功能强大的浏览器插件，用于收集、管理和组织网页书签笔记

## 📖 项目简介

WebNoteCollector 是一个现代化的浏览器扩展程序，旨在帮助用户高效地收集、整理和管理网页内容。通过智能化的标签系统和直观的用户界面，让网页收藏变得更加简单和有序。

## ✨ 主要功能

### 🔖 智能书签收集
- **一键收藏**：点击浮动按钮即可快速收藏当前网页
- **自动提取**：智能提取网页标题、描述和关键信息
- **首次使用引导**：新用户友好的欢迎流程

### 🏷️ 标签管理系统
- **灵活标签**：支持自定义标签分类
- **智能建议**：基于内容的标签推荐
- **批量操作**：支持批量添加、编辑和删除标签

### 🎨 现代化界面
- **响应式设计**：适配各种屏幕尺寸
- **深色模式**：支持明暗主题切换
- **直观操作**：简洁易用的用户界面

### 🔍 高效搜索
- **全文搜索**：支持标题、内容、标签搜索
- **筛选功能**：按标签、日期等条件筛选
- **快速定位**：快速找到所需内容

## 🚀 技术栈

### 前端技术
- **React 18** - 现代化的用户界面框架
- **TypeScript** - 类型安全的开发体验
- **Tailwind CSS** - 实用优先的CSS框架
- **Vite** - 快速的构建工具

### 浏览器扩展
- **Manifest V3** - 最新的扩展程序标准
- **Chrome Extensions API** - 浏览器原生API
- **Content Scripts** - 网页内容交互
- **Background Service Worker** - 后台服务处理

### 开发工具
- **ESLint** - 代码质量检查
- **Prettier** - 代码格式化
- **Git** - 版本控制

## 📁 项目结构

```
WebNoteCollector/
├── src/                          # 源代码目录
│   ├── extension/               # 浏览器插件代码
│   │   ├── background/         # 后台脚本
│   │   │   └── background.ts   # Service Worker
│   │   ├── content/            # 内容脚本
│   │   │   ├── content.ts      # 主要内容脚本
│   │   │   └── content.css     # 样式文件
│   │   ├── popup/              # 弹窗界面
│   │   │   ├── PopupApp.tsx    # 弹窗主组件
│   │   │   └── components/     # 弹窗子组件
│   │   └── options/            # 选项页面
│   │       ├── options.tsx     # 选项页主组件
│   │       └── components/     # 选项页子组件
│   ├── components/             # 共享React组件
│   ├── hooks/                  # 自定义Hooks
│   ├── pages/                  # 页面组件
│   └── config/                 # 配置文件
│       └── version.ts          # 版本管理
├── public/                     # 静态资源
│   ├── icons/                  # 图标文件
│   └── manifest.json           # 扩展程序清单
├── 需求/                       # 项目需求文档
│   ├── 产品需求文档.md         # 详细需求说明
│   └── 图/                     # 设计图和截图
├── package.json                # 项目依赖配置
├── vite.config.ts             # Vite构建配置
├── tsconfig.json              # TypeScript配置
└── tailwind.config.js         # Tailwind CSS配置
```

## 🛠️ 开发环境设置

### 环境要求
- Node.js >= 18.0.0
- npm >= 8.0.0

### 安装步骤

1. **克隆仓库**
   ```bash
   git clone https://github.com/suncexiaobawang/WebNoteCollector.git
   cd WebNoteCollector
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **启动开发服务器**
   ```bash
   npm run dev
   ```

4. **构建扩展程序**
   ```bash
   npm run build
   ```

### 开发命令

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 代码检查
npm run lint

# 类型检查
npm run type-check

# 预览构建结果
npm run preview
```

## 🔧 浏览器安装

### Chrome/Edge 安装步骤

1. 构建项目：`npm run build`
2. 打开浏览器扩展程序页面：`chrome://extensions/`
3. 开启"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择项目的 `dist` 目录

## 📋 使用说明

### 基本使用

1. **收藏网页**
   - 访问任意网页
   - 点击页面右侧的浮动收藏按钮
   - 首次使用会显示欢迎对话框

2. **管理书签**
   - 点击浏览器工具栏的插件图标
   - 在弹窗中查看、搜索和管理书签
   - 使用标签进行分类整理

3. **设置选项**
   - 右键点击插件图标选择"选项"
   - 或在弹窗中点击设置按钮
   - 配置个人偏好和标签管理

## 🎯 版本信息

**当前版本**: v0.0.2

### 更新日志

#### v0.0.2 (2024-12-19)
- 🐛 修复首次使用逻辑错误
- 🐛 解决确认对话框后无法打开主页的问题
- 🐛 修复Service Worker注册失败错误
- 🐛 解决TypeScript编译错误
- ✨ 优化首次使用流程和用户体验

#### v0.0.1 (2024-12-18)
- 🎉 项目初始化
- ✨ 基础功能实现
- 🎨 UI界面设计

## Git使用规范

### 分支命名规范

- 使用小写字母，单词之间用连字符(`-`)分隔
  - 示例：`feature/login-api`、`bugfix/header-styling`
- 采用前缀标识分支类型：
  - `feature/`：新功能开发
  - `bugfix/`：问题修复
  - `hotfix/`：紧急修复
  - `release/`：发布准备
  - `chore/`：日常维护
- 可在分支名称中包含任务编号，以便追踪
  - 示例：`feature/123-login-api`

### 提交信息规范

- 遵循[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)规范：
  - 格式：`<type>(<scope>):<description>`
  - 常用类型：
    - `feat`：新功能
    - `fix`：修复问题
    - `docs`：文档更新
    - `style`：代码格式（不影响功能）
    - `refactor`：重构（非修复或新增功能）
    - `test`：添加或修改测试
    - `chore`：构建过程或辅助工具的变动
  - 示例：`feat(auth): add login endpoint`
- 使用祈使语气，首字母小写，结尾不加句号
  - 示例：`fix(api): handle null response`
- 提交说明应简洁明了：
  - 首行不超过50个字符，正文每行不超过72个字符
- 在正文中详细说明更改动机和背景，可引用相关issue：

```
fix(auth): handle null response
Ensure the login endpoint returns a 401 status code when the user credentials are invalid.
Related issue: #123
```

### 合并策略

- 所有代码合并应通过Pull Request(PR)进行，需经过代码审查
- 主分支(如`main`或`master`)始终保持可部署状态
- 合并前建议使用`git rebase`，保持提交历史整洁
- 使用"Squash and merge"合并策略，避免无效提交污染历史

### 协作流程

- 每个功能或修复应在独立分支上开发，避免直接改动主分支
- 定期同步主分支，减少合并冲突
- 提交前请确保：
  - 本地测试全部通过
  - 遵循项目代码规范
  - 代码已通过审查
- 使用代码审查流程(如GitHub PR)确保团队协作质量

### 自动化与工具

- 使用CI/CD工具(如GitHub Actions、GitLab CI)自动化测试和部署
- 使用Prettier和ESLint保持代码格式统一和质量
- 使用Husky配置Git钩子：
  - 自动执行代码检查、格式化和测试
- 使用语义化版本控制(Semantic Versioning)自动管理版本号

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feature/AmazingFeature`
3. 提交更改：`git commit -m 'Add some AmazingFeature'`
4. 推送到分支：`git push origin feature/AmazingFeature`
5. 提交 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 📞 联系方式

- 项目链接：[https://github.com/suncexiaobawang/WebNoteCollector](https://github.com/suncexiaobawang/WebNoteCollector)
- 问题反馈：[Issues](https://github.com/suncexiaobawang/WebNoteCollector/issues)

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者和用户！

---

⭐ 如果这个项目对你有帮助，请给它一个星标！
