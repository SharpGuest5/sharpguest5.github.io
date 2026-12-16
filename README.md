# 月屿手记

这是一个用 Markdown 写作的静态博客。使用 GitHub Free 账号和公开仓库，就能在 GitHub Pages 免费发布，无需租服务器或配置数据库。

如果打算经常写文章，推荐用**源码和 GitHub Actions**。如果只想先把示例网站放到网上，可以直接跳到文末的[静态包发布](#用静态包直接发布)。两种方式选一种即可。

## 用源码和 GitHub Actions 发布

1. 在 GitHub [创建仓库](https://github.com/new)，选择 **Public**，留空 README、.gitignore 和许可证选项。仓库名用 `你的用户名.github.io` 时，博客地址是 `https://你的用户名.github.io/`。如果命名为 `moon-blog`，地址通常是 `https://你的用户名.github.io/moon-blog/`。
2. 解压源码，先按下文修改 `site.json` 和示例文章。打开新仓库的 **uploading an existing file** 链接，把含有 `package.json` 的那层目录里的内容拖入，提交到 `main`。确认仓库根目录中有 `package.json`、`package-lock.json`、`site.json`、`src`、`posts`、`test` 和 `public`。
3. 打开仓库的 **Settings → Pages**，在 **Build and deployment → Source** 选择 **GitHub Actions**。
4. 如果网页上传漏掉了隐藏文件夹 `.github`，在仓库首页点 **Add file → Create new file**，文件名填 `.github/workflows/pages.yml`，把源码包中同名文件的内容粘贴进去并提交。可以在电脑上开启显示隐藏文件，macOS 快捷键为 `⌘ + Shift + .`。
5. 进入 **Actions → Deploy GitHub Pages**。如果首次推送时尚未启用 Pages，点击 **Run workflow**，选择 `main` 并运行。完成后，在部署记录里点击网址查看博客。

之后每次向 `main` 提交改动，GitHub 都会自动测试、构建并发布。工作流自动读取 Pages 网址来生成 RSS 订阅链接，无需填写密钥。

### 已经使用 Git 的读者

也可以用以下命令替代第 2 步的网页上传。安装 [Git](https://git-scm.com/downloads)，在含有 `package.json` 的目录打开终端，并用自己的 GitHub 用户名和仓库名替换下面的占位文字。

   ```sh
   git init -b main
   git add .
   git commit -m "发布博客"
   git remote add origin https://github.com/你的用户名/仓库名.git
   git push -u origin main
   ```

## 换成自己的博客

修改 `site.json` 中的文字，保留 JSON 的英文双引号和逗号。

- `name`、`headline` 和 `description` 分别控制站名、首页大标题和副标题。手写字体仅包含示例标题所需的字，改标题后会自动用系统宋体或衬线字体。
- `author` 是笔名，`bio` 是一句话简介，`about` 中每个字符串是一段自我介绍。
- `github` 可填写完整个人主页网址，`email` 可填写公开邮箱。无需展示时留空。
- 用自己的方形图片替换 `public/images/avatar.webp` 即可更换头像。

## 写一篇文章

可以直接在 GitHub 网页上打开 `posts` 目录，点击 **Add file → Create new file**，用小写英文字母、数字和短横线给文件命名，例如 `first-night.md`。复制下面的模板，改完后点 **Commit changes** 提交到 `main`。

```markdown
---
title: 第一篇手记
date: "2026-05-20"
category: 生活随笔
tags: [海边, 日常]
summary: 晚饭后去海边散了一会儿步，给今天留下一段小小的记录。
cover: /images/train.webp
---

远处的渔船亮起了灯。

## 回家的路

这里可以继续写正文。
```

日期用带引号的 `YYYY-MM-DD` 格式。封面可选，新增图片先放到 `public/images/`，再用 `/images/文件名` 引用。分类和标签由文章自动汇总。删除 `posts` 中不需要的示例文件即可移除示例文章。

在两行 `---` 之间加入 `draft: true` 可以让文章暂时不出现在网站上。**公开仓库里的草稿源码仍然对所有人可见。** 私人内容请留在本地。

## 本地预览和构建

安装 [Node.js 24](https://nodejs.org/)，在源码目录运行以下命令，然后访问 [本地预览](http://localhost:3000/)。

```sh
npm ci
npm run dev
```

运行 `npm run build` 可在 `dist/` 生成静态文件。手动构建时，若需要 RSS，请将 `site.json` 的 `url` 设为完整博客网址，包含仓库子路径。网址留空时，静态包会隐藏 RSS 入口。

## 用静态包直接发布

1. 在 GitHub 新建公开仓库。解压**静态网站压缩包**，把里面的所有文件和文件夹上传到仓库的 `main` 分支。确认在仓库首页就能看到 `index.html`，避免多套一层目录。
2. 在 **Settings → Pages** 将 **Source** 设为 **Deploy from a branch**，选择 `main` 和 `/(root)`，点击 **Save**。部署完成后，在此页面查看网站地址。

这种方式不需要安装 Node.js。以后修改源码时，需要重新构建并同步 `dist/` 中的内容，包括移除已删除文章的旧页面。
