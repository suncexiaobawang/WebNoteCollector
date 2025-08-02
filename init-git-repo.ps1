# Git初始化和上传脚本

# 初始化Git仓库
git init

# 添加所有文件到暂存区
git add .

# 创建初始提交
git commit -m "feat: 初始项目结构"

# 提示用户输入GitHub仓库URL
$repoUrl = Read-Host -Prompt "请输入GitHub仓库URL (例如: https://github.com/suncexiaobawang/WebNoteCollector.git)"

# 添加远程仓库
git remote add origin $repoUrl

# 设置默认分支为main
git branch -M main

# 推送到远程仓库
git push -u origin main

Write-Host "初始化完成！项目已上传到GitHub仓库: $repoUrl" -ForegroundColor Green
Write-Host "请访问 $repoUrl 查看您的仓库" -ForegroundColor Green