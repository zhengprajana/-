# ChromaVision - 色彩敏感度挑战

面向艺术生的专业色彩敏感度测试游戏，挑战你的视觉极限。

## 功能特点

- **5x5 专业网格**：基于 HSL 色彩模型的动态色块生成。
- **动态难度**：色彩差异随得分增加而减小（20% -> 1%）。
- **实时统计**：得分、倒计时（带奖励/惩罚机制）及最高分记录。
- **响应式设计**：完美适配手机与电脑。

## 技术栈

- **React 19**
- **Vite**
- **Tailwind CSS 4**
- **Motion** (动画)
- **Lucide React** (图标)

## 本地开发

1. 安装依赖：
   ```bash
   npm install
   ```

2. 启动开发服务器：
   ```bash
   npm run dev
   ```

3. 构建生产版本：
   ```bash
   npm run build
   ```

## 部署到 Vercel

本项目已包含 `vercel.json` 配置文件，支持 SPA 路由。直接在 Vercel 控制台导入 GitHub 仓库即可完成部署。
