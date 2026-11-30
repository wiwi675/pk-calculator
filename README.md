# 实验前 PK 计算器

手机网页（H5）：浓度单位换算、动物实验用药量、人等效剂量、给药体积。计算都在浏览器里完成，可放到公众号菜单或图文链接里打开。

```bash
npm install
npm test
npm run dev
npm run build
```

本地开发默认 `http://localhost:5173/`。部署时把 `dist/` 放到任意 HTTPS 静态托管，公众号后台把菜单配成该地址即可。使用 Hash 路由（`#/units`），不依赖服务器 rewrite。
