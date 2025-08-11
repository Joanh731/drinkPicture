# 我的图片站 📸

一个基于GitHub Pages的现代化静态图片站，具有响应式设计和丰富的功能。使用GitHub作为图片存储仓库，实现图片的上传、展示和管理。

## ✨ 功能特色

### 📱 响应式设计
- 完美适配桌面、平板和手机
- 支持深色模式自动切换
- 流畅的动画效果

### 🖼️ 图片管理
- 拖拽上传图片到GitHub仓库
- 图片分类和标签
- 搜索和筛选功能
- 图片预览和下载
- 网格/列表视图切换

### 🔄 GitHub集成
- 使用GitHub作为图片存储仓库
- 自动从GitHub加载图片
- 支持上传图片到GitHub
- 支持从GitHub删除图片

### 🎨 用户界面
- 现代化的Material Design风格
- 直观的操作界面
- 键盘快捷键支持
- 实时通知系统

### 🔧 技术特性
- 纯前端实现，无需后端
- 本地存储支持
- PWA支持（渐进式Web应用）
- SEO友好

## 🚀 快速开始

### 1. 克隆仓库
```bash
git clone https://github.com/yourusername/your-image-gallery.git
cd your-image-gallery
```

### 2. 配置GitHub仓库

1. 创建一个GitHub仓库用于存储图片
2. 生成GitHub个人访问令牌（Personal Access Token）
   - 访问 [GitHub Token Settings](https://github.com/settings/tokens)
   - 点击 "Generate new token"
   - 勾选 "repo" 权限
   - 生成并复制令牌
3. 在网站中点击 "GitHub设置" 按钮
4. 填写以下信息：
   - 用户名：你的GitHub用户名
   - 仓库名：你创建的仓库名
   - 分支名：通常是 "main"
   - 访问令牌：粘贴你生成的个人访问令牌
5. 点击保存

### 3. 部署到GitHub Pages

1. 将代码推送到GitHub仓库
2. 在仓库设置中启用GitHub Pages
3. 选择`main`分支作为源
4. 访问 `https://yourusername.github.io/your-repo-name`

### 4. 本地预览

直接在浏览器中打开`index.html`文件，或使用本地服务器：

```bash
# 使用Python
python -m http.server 8000

# 使用Node.js
npx serve .

# 使用PHP
php -S localhost:8000
```

然后访问 `http://localhost:8000`

## 📁 项目结构

```
├── index.html          # 主页面
├── styles.css         # 样式文件
├── script.js          # 交互逻辑
├── images/            # 图片存储目录
├── _config.yml        # Jekyll配置（GitHub Pages）
└── README.md          # 项目说明
```

## 🎯 使用指南

### 上传图片
1. 点击「上传图片」按钮
2. 拖拽图片到上传区域或点击选择文件
3. 填写图片标题和选择分类
4. 点击「上传」按钮

### 管理图片
- **预览**：点击图片查看大图
- **下载**：鼠标悬停在图片上，点击下载按钮
- **分享**：点击分享按钮复制图片链接
- **删除**：点击删除按钮移除图片

### 搜索和筛选
- 在搜索框中输入关键词搜索图片
- 点击分类标签筛选特定类型的图片
- 使用视图切换按钮在网格和列表视图间切换

### 键盘快捷键
- `Ctrl + U`：打开上传对话框
- `Ctrl + F`：聚焦到搜索框
- `Esc`：关闭模态框

## 🛠️ 自定义配置

### 修改网站信息
编辑 `_config.yml` 文件：
```yaml
title: 你的图片站名称
description: 网站描述
author:
  name: 你的名字
  email: your.email@example.com
url: "https://yourusername.github.io"
```

### 修改颜色主题
编辑 `styles.css` 中的CSS变量：
```css
:root {
    --primary-color: #2c3e50;    /* 主色调 */
    --secondary-color: #3498db;  /* 辅助色 */
    --accent-color: #e74c3c;     /* 强调色 */
    /* 更多变量... */
}
```

### 添加新的分类
编辑 `index.html` 和 `script.js`，在相应位置添加新的分类选项。

## 📊 浏览器支持

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 🤝 贡献指南

1. Fork 这个项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📝 许可证

这个项目基于 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- [Font Awesome](https://fontawesome.com/) - 图标库
- [GitHub Pages](https://pages.github.com/) - 免费托管服务

## 📞 联系方式

如果你有任何问题或建议，欢迎：
- 提交 Issue
- 发送邮件到：your.email@example.com
- 访问我的博客：[your-blog.com](https://your-blog.com)

---

⭐ 如果这个项目对你有帮助，请给个Star支持一下！
