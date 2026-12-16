---
title: 用 CSS 给博客添一盏夜灯
date: "2026-04-12"
category: 技术笔记
tags: [CSS, 前端, 暗色模式]
summary: 深夜打开自己的博客，先被白底晃了一下。用几组 CSS 变量，让页面跟随系统换色，也听读者的选择。
cover: /images/code.webp
---

第一次给博客做暗色模式，我搜遍了样式表，把出现白色的地方都改成了黑色。刷新页面，正文倒是暗下来了，搜索框还白得像一根灯管。

后来整理代码，我把这件事拆成了三步。下面的例子只需要一个有正文、链接和输入框的普通 HTML 页面。

## 先给颜色起名字

我习惯按用途给变量命名。比如纸张、墨水和链接。这样换了配色，读到 `var(--ink)` 也知道它用在哪儿。

```css
:root {
  color-scheme: light;
  --paper: #f7f9fe;
  --ink: #20304b;
  --link: #2255b5;
}

body {
  background: var(--paper);
  color: var(--ink);
}

a {
  color: var(--link);
}
```

这里的 `color-scheme` 很容易漏掉。它告诉浏览器，页面采用哪套配色，浏览器就能为原生表单控件和滚动条挑选相应的外观。自己给输入框写过固定背景色的话，也要记得把它换成变量。

## 让系统替第一次来的读者选

把下面这段接在刚才的样式后面。系统偏好深色时，浏览器会采用另一组变量。打开页面以后再切换系统外观，颜色也会跟着变。

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    color-scheme: dark;
    --paper: #101b30;
    --ink: #dbe6fc;
    --link: #91bdff;
  }
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --paper: #101b30;
  --ink: #dbe6fc;
  --link: #91bdff;
}
```

选择器里的 `:not([data-theme])` 给读者留了个开关。只要根元素上有这个属性，系统偏好就先让到一边。

## 留一条回到自动模式的路

可以打开浏览器控制台，逐行运行下面三句，留意正文和搜索框的变化。

```js
document.documentElement.dataset.theme = 'dark'
document.documentElement.dataset.theme = 'light'
delete document.documentElement.dataset.theme
```

最后一句要删除属性。赋一个空字符串，属性依然存在，媒体查询里的那条规则就匹配不上了。我第一次写的时候，正好在这里绕了半个小时。

这几行只管当前页面。要让偏好在刷新后依然有效，可以把选择存进 `localStorage`，下次在页面绘制前读回来。选回自动模式时，顺手清掉那条记录。

收工前，我关了台灯，从头到尾读完一篇长文章。链接的蓝色在夜里有点刺眼，于是我又调了两次。这个步骤花的时间，差不多赶上写代码了。
