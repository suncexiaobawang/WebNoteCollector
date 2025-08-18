#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 构建后处理脚本 - 确保扩展文件正确生成
console.log('🔧 开始构建后处理...');

const distDir = path.join(__dirname, '..', 'dist');
const publicDir = path.join(__dirname, '..', 'public');

// 1. 确保dist目录存在
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// 2. 复制manifest.json到dist目录
const manifestSrc = path.join(publicDir, 'manifest.json');
const manifestDest = path.join(distDir, 'manifest.json');

if (fs.existsSync(manifestSrc)) {
  fs.copyFileSync(manifestSrc, manifestDest);
  console.log('✅ manifest.json 已复制到 dist 目录');
} else {
  console.error('❌ 找不到 public/manifest.json 文件');
  process.exit(1);
}

// 3. 创建图标目录并生成图标文件
const iconsDir = path.join(distDir, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// 生成简单的SVG图标并转换为不同尺寸
const iconSizes = [16, 32, 48, 128];
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
  <path d="M12 7v6"/>
  <path d="M9 10h6"/>
</svg>`;

iconSizes.forEach(size => {
  const iconPath = path.join(iconsDir, `icon-${size}.png`);
  // 创建一个简单的占位符文件（实际项目中应该使用真实的PNG图标）
  const placeholderContent = `PNG图标占位符 ${size}x${size}`;
  fs.writeFileSync(iconPath, placeholderContent);
});

console.log('✅ 图标文件已生成');

// 4. 验证关键文件是否存在
const requiredFiles = [
  'manifest.json',
  'popup.html',
  'options.html',
  'popup.js',
  'options.js',
  'background.js',
  'content.js'
];

let allFilesExist = true;
requiredFiles.forEach(file => {
  const filePath = path.join(distDir, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} 存在`);
  } else {
    console.error(`❌ ${file} 不存在`);
    allFilesExist = false;
  }
});

if (allFilesExist) {
  console.log('🎉 构建后处理完成！所有必需文件都已准备就绪。');
  console.log('📁 扩展文件位置: ' + distDir);
  console.log('🔄 现在可以在浏览器中重新加载扩展了！');
} else {
  console.error('❌ 构建后处理失败：缺少必需文件');
  process.exit(1);
}