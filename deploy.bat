@echo off
chcp 65001 >nul
echo ========================================
echo [部署] 部署图片站到GitHub Pages
echo ========================================
echo.

echo [检查] 检查Git状态...
git status

echo.
echo [添加] 添加所有文件...
git add .

echo.
echo [提交] 请输入提交信息 (直接按回车使用默认信息):
set /p commit_msg="提交信息: "
if "%commit_msg%"=="" set commit_msg=[更新] 更新图片站内容

echo.
echo [提交] 提交更改...
git commit -m "%commit_msg%"

echo.
echo [推送] 推送到远程仓库...
git push origin main

echo.
echo [检查] 检查是否需要创建images目录...
if not exist "images" (
    echo [创建] 创建images目录...
    mkdir images
    echo [创建] 创建.gitkeep文件以保留空目录...
    type nul > images\.gitkeep
    echo [添加] 添加images目录...
    git add images
    echo [提交] 提交images目录...
    git commit -m "[添加] 添加images目录"
    echo [推送] 推送images目录...
    git push origin main
)

echo.
echo [成功] 部署完成！
echo [链接] 请访问: https://Joanh731.github.io/drinkPicture
echo [提示] 记得在GitHub仓库设置中启用Pages功能
echo [提示] 记得配置GitHub仓库信息以启用图片上传功能
echo.

pause
