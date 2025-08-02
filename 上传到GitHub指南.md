# 如何将项目上传到GitHub

## 前提条件

1. 已安装Git客户端
2. 拥有GitHub账号
3. 已在GitHub上创建名为`WebNoteCollector`的仓库

## 方法一：使用提供的脚本（推荐）

1. 在项目根目录下，右键选择"在PowerShell中打开"
2. 执行以下命令：
   ```powershell
   .\init-git-repo.ps1
   ```
3. 根据提示输入GitHub仓库URL，例如：
   ```
   https://github.com/suncexiaobawang/WebNoteCollector.git
   ```
4. 脚本会自动完成初始化、提交和推送操作

## 方法二：手动执行Git命令

如果您希望手动控制整个过程，可以按照以下步骤操作：

1. 打开命令行工具，进入项目根目录
2. 初始化Git仓库：
   ```bash
   git init
   ```
3. 添加所有文件到暂存区：
   ```bash
   git add .
   ```
4. 创建初始提交：
   ```bash
   git commit -m "feat: 初始项目结构"
   ```
5. 添加远程仓库：
   ```bash
   git remote add origin https://github.com/suncexiaobawang/WebNoteCollector.git
   ```
6. 设置默认分支为main：
   ```bash
   git branch -M main
   ```
7. 推送到远程仓库：
   ```bash
   git push -u origin main
   ```

## 验证上传结果

完成上述步骤后，访问您的GitHub仓库页面：
```
https://github.com/suncexiaobawang/WebNoteCollector
```

确认所有文件已正确上传。

## 注意事项

- 确保已在GitHub上创建了同名仓库
- 如果遇到身份验证问题，请确保已配置GitHub凭据
- 上传大文件可能需要使用Git LFS