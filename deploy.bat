@echo off
echo ========================================
echo 🚀 部署图片站到GitHub Pages
echo ========================================
echo.

echo 📋 检查Git状态...
git status

echo.
echo 📦 添加所有文件...
git add .

echo.
echo 💬 请输入提交信息 (直接按回车使用默认信息):
set /p commit_msg="提交信息: "
if "%commit_msg%"=="" set commit_msg=✨ 更新图片站内容

echo.
echo 📝 提交更改...
git commit -m "%commit_msg%"

echo.
echo 🌐 推送到远程仓库...
git push origin main

echo.
echo ✅ 部署完成！
echo 🔗 请访问: https://yourusername.github.io/your-repo-name
echo 📝 记得在GitHub仓库设置中启用Pages功能
echo.

pause
