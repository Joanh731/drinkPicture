// 全局变量
let currentView = 'grid';
let currentCategory = 'all';
let images = [];

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    initGitHubConfig();
    setupEventListeners();
    loadImages();
    
    // 不再需要添加GitHub配置按钮，因为已经在HTML中添加了
    // addGitHubConfigButton();
    
    // 直接绑定上传按钮事件
    bindUploadButtonEvent();
    
    // 检查控制台是否正常工作
    console.log('应用初始化完成');
}

// 绑定上传按钮事件
function bindUploadButtonEvent() {
    const uploadButton = document.getElementById('upload-button');
    if (uploadButton) {
        console.log('上传按钮已找到，绑定事件');
        // 移除可能存在的旧事件监听器
        uploadButton.removeEventListener('click', handleUploadButtonClick);
        // 添加新的事件监听器
        uploadButton.addEventListener('click', handleUploadButtonClick);
    } else {
        console.error('上传按钮未找到');
    }
}

// 上传按钮点击处理函数
function handleUploadButtonClick(e) {
    e.preventDefault();
    console.log('上传按钮被点击');
    uploadImages();
}

// 添加GitHub配置按钮
function addGitHubConfigButton() {
    const nav = document.querySelector('.nav');
    const configBtn = document.createElement('button');
    configBtn.className = 'nav-btn';
    configBtn.innerHTML = '<i class="fab fa-github"></i> GitHub设置';
    configBtn.onclick = showGitHubConfigModal;
    nav.appendChild(configBtn);
}

// 设置事件监听器
function setupEventListeners() {
    // 搜索功能
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }

    // 分类筛选
    const categoryBtns = document.querySelectorAll('.category-btn');
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', handleCategoryFilter);
    });

    // 上传区域拖拽功能
    setupUploadAreaEvents();
    
    // 模态框点击外部关闭
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    });

    // 图片点击预览
    setupImagePreview();

    // 键盘快捷键
    document.addEventListener('keydown', handleKeyboard);
}

// 设置上传区域事件
function setupUploadAreaEvents() {
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    
    if (uploadArea && fileInput) {
        console.log('设置上传区域事件');
        // 移除可能存在的旧事件
        const newFileInput = fileInput.cloneNode(true);
        fileInput.parentNode.replaceChild(newFileInput, fileInput);
        
        // 添加新事件
        uploadArea.addEventListener('click', () => {
            console.log('上传区域被点击');
            document.getElementById('file-input').click();
        });
        uploadArea.addEventListener('dragover', handleDragOver);
        uploadArea.addEventListener('dragleave', handleDragLeave);
        uploadArea.addEventListener('drop', handleDrop);
        
        newFileInput.addEventListener('change', (e) => {
            console.log('文件选择事件触发');
            handleFileSelect(e);
        });
    } else {
        console.error('上传区域或文件输入框未找到');
    }
}

// 从GitHub加载图片列表
async function loadImagesFromGitHub() {
    if (!githubConfig.owner || !githubConfig.repo) {
        return null;
    }
    
    try {
        // 获取images目录下的所有文件
        const response = await fetch(`https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}/contents/images`, {
            headers: githubConfig.token ? {
                'Authorization': `token ${githubConfig.token}`
            } : {}
        });
        
        if (!response.ok) {
            if (response.status === 404) {
                // 目录不存在，可能是首次使用
                return [];
            }
            throw new Error(`获取图片列表失败: ${response.statusText}`);
        }
        
        const files = await response.json();
        
        // 过滤出图片文件
        const imageFiles = files.filter(file => 
            file.type === 'file' && 
            /\.(jpe?g|png|gif|webp|svg)$/i.test(file.name)
        );
        
        // 转换为图片对象
        return imageFiles.map(file => {
            // 从文件名中提取信息
            const nameParts = file.name.split('-');
            const timestamp = nameParts[0];
            const titleWithExt = nameParts.slice(1).join('-');
            const title = titleWithExt.replace(/\.[^/.]+$/, '').replace(/-/g, ' ');
            
            // 根据文件扩展名猜测分类
            let category = 'other';
            if (titleWithExt.includes('nature') || titleWithExt.includes('landscape')) {
                category = 'nature';
            } else if (titleWithExt.includes('city') || titleWithExt.includes('urban')) {
                category = 'city';
            } else if (titleWithExt.includes('people') || titleWithExt.includes('portrait')) {
                category = 'people';
            } else if (titleWithExt.includes('tech') || titleWithExt.includes('technology')) {
                category = 'tech';
            }
            
            // 创建日期（从时间戳或使用文件创建日期）
            const date = timestamp ? new Date(parseInt(timestamp)).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
            
            return {
                id: Date.now() + Math.random(),
                src: file.download_url,
                title: title || file.name,
                category: category,
                date: date,
                alt: title || file.name,
                github: {
                    path: file.path,
                    sha: file.sha
                }
            };
        });
    } catch (error) {
        console.error('从GitHub加载图片失败:', error);
        showNotification(`从GitHub加载图片失败: ${error.message}`, 'error');
        return null;
    }
}

// 加载图片（从GitHub、localStorage或示例数据）
async function loadImages() {
    // 先尝试从localStorage加载
    const savedImages = localStorage.getItem('gallery-images');
    if (savedImages) {
        images = JSON.parse(savedImages);
    } else {
        // 初始示例数据
        images = [
            {
                id: 1,
                src: 'https://via.placeholder.com/300x200?text=示例图片1',
                title: '示例图片1',
                category: 'nature',
                date: '2025-08-08',
                alt: '示例图片1'
            },
            {
                id: 2,
                src: 'https://via.placeholder.com/300x200?text=示例图片2',
                title: '示例图片2',
                category: 'city',
                date: '2025-08-08',
                alt: '示例图片2'
            }
        ];
    }
    
    // 如果配置了GitHub，尝试从GitHub加载
    if (githubConfig.owner && githubConfig.repo) {
        try {
            const githubImages = await loadImagesFromGitHub();
            if (githubImages && githubImages.length > 0) {
                // 合并GitHub图片和本地图片，去重
                const existingIds = new Set(images.map(img => img.id));
                const existingPaths = new Set();
                
                // 收集已有的GitHub路径
                images.forEach(img => {
                    if (img.github && img.github.path) {
                        existingPaths.add(img.github.path);
                    }
                });
                
                // 添加新的GitHub图片
                githubImages.forEach(img => {
                    if (!existingPaths.has(img.github.path)) {
                        images.push(img);
                    }
                });
                
                // 按日期排序
                images.sort((a, b) => new Date(b.date) - new Date(a.date));
                
                // 保存合并后的图片
                saveImages();
            }
        } catch (error) {
            console.error('加载GitHub图片时出错:', error);
        }
    }
    
    renderImages();
}

// 渲染图片
function renderImages(imagesToRender = images) {
    const gallery = document.getElementById('gallery');
    
    if (imagesToRender.length === 0) {
        gallery.innerHTML = `
            <div class="no-images">
                <i class="fas fa-images"></i>
                <h3>暂无图片</h3>
                <p>点击上传按钮添加您的第一张图片</p>
            </div>
        `;
        return;
    }

    gallery.innerHTML = imagesToRender.map(image => `
        <div class="image-item" data-category="${image.category}" data-id="${image.id}">
            <img src="${image.src}" alt="${image.alt}" loading="lazy">
            <div class="image-overlay">
                <div class="image-info">
                    <h3>${image.title}</h3>
                    <p>上传时间: ${image.date}</p>
                </div>
                <div class="image-actions">
                    <button onclick="downloadImage(${image.id})" title="下载">
                        <i class="fas fa-download"></i>
                    </button>
                    <button onclick="shareImage(${image.id})" title="分享">
                        <i class="fas fa-share"></i>
                    </button>
                    <button onclick="deleteImage(${image.id})" title="删除" class="delete-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    setupImagePreview();
}

// 设置图片预览功能
function setupImagePreview() {
    const imageItems = document.querySelectorAll('.image-item img');
    imageItems.forEach(img => {
        img.addEventListener('click', (e) => {
            e.stopPropagation();
            showImagePreview(e.target);
        });
    });
}

// 显示图片预览
function showImagePreview(imgElement) {
    const modal = document.getElementById('preview-modal');
    const previewImg = document.getElementById('preview-image');
    const previewTitle = document.getElementById('preview-title');
    const previewDate = document.getElementById('preview-date');
    
    const imageItem = imgElement.closest('.image-item');
    const imageId = parseInt(imageItem.dataset.id);
    const image = images.find(img => img.id === imageId);
    
    if (image) {
        previewImg.src = image.src;
        previewImg.alt = image.alt;
        previewTitle.textContent = image.title;
        previewDate.textContent = `上传时间: ${image.date}`;
        
        modal.classList.add('show');
    }
}

// 搜索功能
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const filteredImages = images.filter(image => {
        const matchesSearch = image.title.toLowerCase().includes(query) || 
                            image.category.toLowerCase().includes(query);
        const matchesCategory = currentCategory === 'all' || image.category === currentCategory;
        return matchesSearch && matchesCategory;
    });
    renderImages(filteredImages);
}

// 分类筛选
function handleCategoryFilter(e) {
    // 移除所有激活状态
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 激活当前按钮
    e.target.classList.add('active');
    currentCategory = e.target.dataset.category;
    
    // 筛选图片
    const filteredImages = currentCategory === 'all' 
        ? images 
        : images.filter(image => image.category === currentCategory);
    
    renderImages(filteredImages);
}

// 切换视图模式
function toggleView() {
    const gallery = document.getElementById('gallery');
    const viewIcon = document.getElementById('view-icon');
    const viewText = document.getElementById('view-text');
    
    if (currentView === 'grid') {
        gallery.classList.add('list-view');
        viewIcon.className = 'fas fa-th-large';
        viewText.textContent = '列表视图';
        currentView = 'list';
    } else {
        gallery.classList.remove('list-view');
        viewIcon.className = 'fas fa-th';
        viewText.textContent = '网格视图';
        currentView = 'grid';
    }
}

// 显示上传模态框
function showUploadModal() {
    console.log('显示上传模态框');
    const modal = document.getElementById('upload-modal');
    modal.classList.add('show');
    
    // 重置表单
    document.getElementById('image-title').value = '';
    document.getElementById('image-category').value = 'other';
    
    // 重置上传区域
    const uploadArea = document.getElementById('upload-area');
    if (uploadArea) {
        uploadArea.innerHTML = `
            <i class="fas fa-cloud-upload-alt"></i>
            <p>拖拽图片到这里或点击选择文件</p>
            <input type="file" id="file-input" accept="image/*" multiple>
        `;
        
        // 设置上传区域事件
        setupUploadAreaEvents();
    }
    
    // 确保上传按钮可点击
    const uploadButton = document.getElementById('upload-button');
    if (uploadButton) {
        uploadButton.disabled = false;
        uploadButton.innerHTML = '上传';
        console.log('上传按钮已重置');
    }
}

// 隐藏上传模态框
function hideUploadModal() {
    const modal = document.getElementById('upload-modal');
    modal.classList.remove('show');
}

// 隐藏预览模态框
function hidePreviewModal() {
    const modal = document.getElementById('preview-modal');
    modal.classList.remove('show');
}

// 拖拽处理
function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    
    const files = Array.from(e.dataTransfer.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length > 0) {
        processFiles(imageFiles);
    }
}

// 文件选择处理
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    processFiles(files);
}

// 处理选中的文件
function processFiles(files) {
    files.forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                previewSelectedImage(e.target.result, file.name);
            };
            reader.readAsDataURL(file);
        }
    });
}

// 预览选中的图片
function previewSelectedImage(src, filename) {
    const uploadArea = document.getElementById('upload-area');
    uploadArea.innerHTML = `
        <div class="preview-selected">
            <img src="${src}" alt="${filename}" style="max-width: 100%; max-height: 200px; object-fit: contain;">
            <p>${filename}</p>
            <button type="button" onclick="resetUploadArea()" class="btn btn-secondary">
                <i class="fas fa-times"></i> 重新选择
            </button>
        </div>
    `;
    
    // 自动填充标题
    const titleInput = document.getElementById('image-title');
    if (!titleInput.value) {
        titleInput.value = filename.replace(/\.[^/.]+$/, ''); // 移除扩展名
    }
}

// 重置上传区域
function resetUploadArea() {
    const uploadArea = document.getElementById('upload-area');
    uploadArea.innerHTML = `
        <i class="fas fa-cloud-upload-alt"></i>
        <p>拖拽图片到这里或点击选择文件</p>
        <input type="file" id="file-input" accept="image/*" multiple>
    `;
    
    // 重新设置上传区域的所有事件
    setupUploadAreaEvents();
    console.log('上传区域已重置');
}

// GitHub 仓库配置
const githubConfig = {
    owner: '', // 用户名
    repo: '', // 仓库名
    branch: 'main', // 分支名
    token: '' // GitHub 个人访问令牌
};

// 初始化 GitHub 配置
function initGitHubConfig() {
    const savedConfig = localStorage.getItem('github-config');
    if (savedConfig) {
        Object.assign(githubConfig, JSON.parse(savedConfig));
    }
}

// 保存 GitHub 配置
function saveGitHubConfig() {
    localStorage.setItem('github-config', JSON.stringify(githubConfig));
}

// 显示 GitHub 配置模态框
function showGitHubConfigModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'github-config-modal';
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>GitHub 仓库配置</h2>
                <button class="close-btn" onclick="document.getElementById('github-config-modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label for="github-owner">用户名:</label>
                    <input type="text" id="github-owner" value="${githubConfig.owner}" placeholder="输入GitHub用户名...">
                </div>
                <div class="form-group">
                    <label for="github-repo">仓库名:</label>
                    <input type="text" id="github-repo" value="${githubConfig.repo}" placeholder="输入仓库名...">
                </div>
                <div class="form-group">
                    <label for="github-branch">分支名:</label>
                    <input type="text" id="github-branch" value="${githubConfig.branch}" placeholder="输入分支名...">
                </div>
                <div class="form-group">
                    <label for="github-token">访问令牌:</label>
                    <input type="password" id="github-token" value="${githubConfig.token}" placeholder="输入GitHub个人访问令牌...">
                    <small>需要有repo权限的个人访问令牌。<a href="https://github.com/settings/tokens" target="_blank">创建令牌</a></small>
                </div>
                <div class="form-info">
                    <p><i class="fas fa-info-circle"></i> 注意：</p>
                    <ul>
                        <li>仓库可以是公开(public)或私有(private)的</li>
                        <li>确保仓库中存在<code>images</code>目录</li>
                        <li>访问令牌需要有<code>repo</code>权限</li>
                    </ul>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="document.getElementById('github-config-modal').remove()">取消</button>
                <button class="btn btn-primary" onclick="saveGitHubSettings()">保存</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.classList.add('show');
}

// 保存 GitHub 设置
async function saveGitHubSettings() {
    githubConfig.owner = document.getElementById('github-owner').value.trim();
    githubConfig.repo = document.getElementById('github-repo').value.trim();
    githubConfig.branch = document.getElementById('github-branch').value.trim();
    githubConfig.token = document.getElementById('github-token').value.trim();
    
    if (githubConfig.owner && githubConfig.repo && githubConfig.token) {
        // 保存配置前检查仓库和images目录
        const checkResult = await checkAndCreateImagesDir();
        if (!checkResult.success) {
            showNotification(`GitHub配置错误: ${checkResult.message}`, 'error');
            return;
        }
    }
    
    saveGitHubConfig();
    document.getElementById('github-config-modal').remove();
    showNotification('GitHub 配置已保存', 'success');
}

// 检查并创建images目录
async function checkAndCreateImagesDir() {
    try {
        if (!githubConfig.owner || !githubConfig.repo || !githubConfig.token) {
            return { success: false, message: '请先完成GitHub配置' };
        }
        
        // 检查仓库是否存在
        const repoResponse = await fetch(`https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}`, {
            headers: {
                'Authorization': `token ${githubConfig.token}`
            }
        });
        
        if (!repoResponse.ok) {
            if (repoResponse.status === 404) {
                return { success: false, message: '仓库不存在，请检查用户名和仓库名' };
            } else if (repoResponse.status === 401) {
                return { success: false, message: '访问令牌无效或已过期' };
            } else {
                return { success: false, message: `检查仓库失败: ${repoResponse.statusText}` };
            }
        }
        
        // 检查images目录是否存在
        const dirResponse = await fetch(`https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}/contents/images`, {
            headers: {
                'Authorization': `token ${githubConfig.token}`
            }
        });
        
        if (dirResponse.ok) {
            return { success: true, message: 'images目录已存在' };
        }
        
        if (dirResponse.status !== 404) {
            return { success: false, message: `检查images目录失败: ${dirResponse.statusText}` };
        }
        
        // 创建images目录（通过创建.gitkeep文件）
        const createResponse = await fetch(`https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}/contents/images/.gitkeep`, {
            method: 'PUT',
            headers: {
                'Authorization': `token ${githubConfig.token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: '创建images目录',
                content: 'IyBUaGlzIGZpbGUgaXMgdXNlZCB0byBtYWludGFpbiB0aGUgaW1hZ2VzIGRpcmVjdG9yeQo=', // Base64 for a comment
                branch: githubConfig.branch
            })
        });
        
        if (!createResponse.ok) {
            const errorData = await createResponse.json().catch(() => ({}));
            return { success: false, message: `创建images目录失败: ${errorData.message || createResponse.statusText}` };
        }
        
        return { success: true, message: 'images目录已创建' };
    } catch (error) {
        console.error('检查GitHub仓库出错:', error);
        return { success: false, message: `检查出错: ${error.message}` };
    }
}

// 上传图片到 GitHub
async function uploadToGitHub(file, title, category) {
    if (!githubConfig.owner || !githubConfig.repo || !githubConfig.token) {
        showNotification('请先配置 GitHub 仓库信息', 'error');
        showGitHubConfigModal();
        return null;
    }
    
    try {
        // 生成唯一文件名
        const timestamp = Date.now();
        const fileExtension = file.name.split('.').pop();
        const fileName = `images/${timestamp}-${title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.${fileExtension}`;
        
        // 将文件转换为 base64
        const reader = new FileReader();
        const fileContent = await new Promise((resolve) => {
            reader.onload = (e) => resolve(e.target.result);
            reader.readAsArrayBuffer(file);
        });
        
        // 转换为 base64
        const base64Content = btoa(String.fromCharCode(...new Uint8Array(fileContent)));
        
        console.log(`正在上传到 GitHub: ${githubConfig.owner}/${githubConfig.repo}/${fileName}`);
        
        // 上传到 GitHub
        const response = await fetch(`https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}/contents/${fileName}`, {
            method: 'PUT',
            headers: {
                'Authorization': `token ${githubConfig.token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: `上传图片: ${title}`,
                content: base64Content,
                branch: githubConfig.branch
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.message || response.statusText;
            
            if (response.status === 404) {
                throw new Error(`仓库或路径不存在，请确认仓库名称正确且存在images目录 (${errorMessage})`);
            } else if (response.status === 401) {
                throw new Error(`访问令牌无效或已过期 (${errorMessage})`);
            } else {
                throw new Error(`上传失败: ${errorMessage}`);
            }
        }
        
        const data = await response.json();
        
        // 返回图片的 URL
        return {
            url: `https://raw.githubusercontent.com/${githubConfig.owner}/${githubConfig.repo}/${githubConfig.branch}/${fileName}`,
            path: fileName,
            sha: data.content.sha
        };
    } catch (error) {
        console.error('上传到 GitHub 失败:', error);
        showNotification(`上传失败: ${error.message}`, 'error');
        return null;
    }
}

// 上传图片
async function uploadImages() {
    console.log('uploadImages函数被调用');
    const fileInput = document.getElementById('file-input');
    const title = document.getElementById('image-title').value.trim();
    const category = document.getElementById('image-category').value;
    
    console.log('文件数量:', fileInput.files.length);
    console.log('标题:', title);
    console.log('分类:', category);
    
    if (fileInput.files.length === 0) {
        showNotification('请选择要上传的图片', 'error');
        return;
    }
    
    if (!title) {
        showNotification('请输入图片标题', 'error');
        return;
    }
    
    // 显示上传按钮的加载状态
    const uploadBtn = document.getElementById('upload-button');
    if (!uploadBtn) {
        console.error('找不到上传按钮');
        showNotification('系统错误，请刷新页面重试', 'error');
        return;
    }
    
    const originalText = uploadBtn.innerHTML;
    uploadBtn.innerHTML = '<span class="loading"></span> 上传中...';
    uploadBtn.disabled = true;
    console.log('上传按钮状态已更新');
    
    try {
        console.log('开始上传图片处理');
        
        // 如果没有配置GitHub，则使用本地存储模式
        if (!githubConfig.owner || !githubConfig.repo || !githubConfig.token) {
            console.log('未配置GitHub，使用本地存储模式');
            for (let i = 0; i < fileInput.files.length; i++) {
                const file = fileInput.files[i];
                const fileTitle = title + (i > 0 ? ` (${i + 1})` : '');
                
                console.log(`处理第${i+1}个文件: ${file.name}`);
                
                // 读取文件为DataURL
                const reader = new FileReader();
                const imageDataUrl = await new Promise((resolve) => {
                    reader.onload = (e) => resolve(e.target.result);
                    reader.readAsDataURL(file);
                });
                
                // 创建新图片对象
                const newImage = {
                    id: Date.now() + i,
                    src: imageDataUrl,
                    title: fileTitle,
                    category: category,
                    date: new Date().toISOString().split('T')[0],
                    alt: fileTitle
                };
                
                images.unshift(newImage);
                console.log(`图片${i+1}上传成功（本地模式）`);
            }
            
            // 保存图片数据
            saveImages();
            renderImages();
            
            // 隐藏上传模态框
            hideUploadModal();
            showNotification('图片上传成功！', 'success');
        } else {
            // GitHub模式
            for (let i = 0; i < fileInput.files.length; i++) {
                const file = fileInput.files[i];
                const fileTitle = title + (i > 0 ? ` (${i + 1})` : '');
                
                console.log(`处理第${i+1}个文件: ${file.name}`);
                
                // 上传到 GitHub
                const githubResult = await uploadToGitHub(file, fileTitle, category);
                
                if (githubResult) {
                    console.log('上传成功，创建图片对象');
                    // 创建新图片对象
                    const newImage = {
                        id: Date.now() + i,
                        src: githubResult.url,
                        title: fileTitle,
                        category: category,
                        date: new Date().toISOString().split('T')[0],
                        alt: fileTitle,
                        github: {
                            path: githubResult.path,
                            sha: githubResult.sha
                        }
                    };
                    
                    images.unshift(newImage);
                    console.log(`图片${i+1}上传成功`);
                } else {
                    console.error(`图片${i+1}上传失败`);
                    showNotification(`图片${i+1}上传失败`, 'error');
                }
            }
            
            // 保存图片数据
            saveImages();
            renderImages();
            
            // 隐藏上传模态框
            hideUploadModal();
            showNotification('图片上传成功！', 'success');
        }
        
        console.log('上传流程完成，模态框已关闭');
    } catch (error) {
        console.error('上传过程中出错:', error);
        showNotification(`上传失败: ${error.message}`, 'error');
    } finally {
        // 确保按钮状态总是被恢复
        console.log('恢复上传按钮状态');
        uploadBtn.innerHTML = originalText;
        uploadBtn.disabled = false;
    }
}

// 下载图片
function downloadImage(imageId) {
    const image = images.find(img => img.id === imageId);
    if (image) {
        const link = document.createElement('a');
        link.href = image.src;
        link.download = `${image.title}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showNotification('图片下载中...', 'success');
    }
}

// 分享图片
function shareImage(imageId) {
    const image = images.find(img => img.id === imageId);
    if (image) {
        if (navigator.share) {
            navigator.share({
                title: image.title,
                text: `查看这张图片: ${image.title}`,
                url: image.src
            }).catch(console.error);
        } else {
            // 复制链接到剪贴板
            navigator.clipboard.writeText(image.src).then(() => {
                showNotification('图片链接已复制到剪贴板', 'success');
            }).catch(() => {
                showNotification('分享失败，请手动复制链接', 'error');
            });
        }
    }
}

// 从GitHub删除图片
async function deleteFromGitHub(image) {
    if (!githubConfig.owner || !githubConfig.repo || !githubConfig.token) {
        showNotification('请先配置 GitHub 仓库信息', 'error');
        showGitHubConfigModal();
        return false;
    }
    
    if (!image.github || !image.github.path || !image.github.sha) {
        // 本地图片，不需要从GitHub删除
        return true;
    }
    
    try {
        const response = await fetch(`https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}/contents/${image.github.path}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `token ${githubConfig.token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: `删除图片: ${image.title}`,
                sha: image.github.sha,
                branch: githubConfig.branch
            })
        });
        
        if (!response.ok) {
            throw new Error(`删除失败: ${response.statusText}`);
        }
        
        return true;
    } catch (error) {
        console.error('从 GitHub 删除失败:', error);
        showNotification(`删除失败: ${error.message}`, 'error');
        return false;
    }
}

// 删除图片
async function deleteImage(imageId) {
    if (confirm('确定要删除这张图片吗？此操作不可撤销。')) {
        const image = images.find(img => img.id === imageId);
        
        if (image) {
            // 显示删除中状态
            showNotification('正在删除图片...', 'info');
            
            // 如果是GitHub图片，先从GitHub删除
            if (image.github) {
                const deleted = await deleteFromGitHub(image);
                if (!deleted) {
                    return; // 删除失败，不继续
                }
            }
            
            // 从本地删除
            images = images.filter(img => img.id !== imageId);
            saveImages();
            renderImages();
            
            showNotification('图片已删除', 'success');
        }
    }
}


// 加载更多图片（示例功能）
function loadMoreImages() {
    const btn = document.querySelector('.load-more-btn');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = '<span class="loading"></span> 加载中...';
    btn.disabled = true;
    
    // 模拟加载更多图片
    setTimeout(() => {
        // 这里可以添加实际的加载更多逻辑
        showNotification('暂无更多图片', 'info');
        
        btn.innerHTML = originalText;
        btn.disabled = false;
    }, 1000);
}

// 保存图片到localStorage
function saveImages() {
    try {
        console.log('保存图片数据到localStorage');
        localStorage.setItem('gallery-images', JSON.stringify(images));
        console.log('保存成功，共保存', images.length, '张图片');
        return true;
    } catch (error) {
        console.error('保存图片数据失败:', error);
        // 如果是存储空间不足错误，尝试清理一些数据
        if (error.name === 'QuotaExceededError') {
            showNotification('存储空间不足，请删除一些图片后重试', 'error');
        }
        return false;
    }
}

// 处理键盘事件
function handleKeyboard(e) {
    // ESC键关闭所有模态框
    if (e.key === 'Escape') {
        const modals = document.querySelectorAll('.modal.show');
        modals.forEach(modal => {
            modal.classList.remove('show');
        });
    }
    
    // Ctrl+U 打开上传模态框
    if (e.ctrlKey && e.key === 'u') {
        e.preventDefault();
        showUploadModal();
    }
}

// 获取通知图标
function getNotificationIcon(type) {
    switch(type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        case 'info':
        default: return 'fa-info-circle';
    }
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// 显示通知
function showNotification(message, type = 'info') {
    // 检查是否已存在通知容器
    let notificationContainer = document.querySelector('.notification-container');
    
    if (!notificationContainer) {
        notificationContainer = document.createElement('div');
        notificationContainer.className = 'notification-container';
        notificationContainer.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 3000;';
        document.body.appendChild(notificationContainer);
    }
    
    // 创建新通知
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = 'background: white; border-radius: 8px; box-shadow: 0 5px 20px rgba(0,0,0,0.2); margin-bottom: 10px; transform: translateX(400px); transition: all 0.3s ease; min-width: 300px;';
    
    notification.innerHTML = `
        <div class="notification-content" style="padding: 15px 20px; display: flex; align-items: center; gap: 10px;">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
            <button class="close-notification" style="margin-left: auto; background: none; border: none; cursor: pointer;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    // 添加样式
    if (type === 'success') notification.style.borderLeft = '4px solid #27ae60';
    if (type === 'error') notification.style.borderLeft = '4px solid #e74c3c';
    if (type === 'info') notification.style.borderLeft = '4px solid #3498db';
    if (type === 'warning') notification.style.borderLeft = '4px solid #f39c12';
    
    // 添加到容器
    notificationContainer.appendChild(notification);
    
    // 添加关闭按钮事件
    const closeBtn = notification.querySelector('.close-notification');
    closeBtn.addEventListener('click', () => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    });
    
    // 显示动画
    setTimeout(() => notification.style.transform = 'translateX(0)', 10);
    
    // 自动隐藏
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// 获取通知图标
function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        case 'info':
        default: return 'fa-info-circle';
    }
}

// 键盘快捷键
function handleKeyboard(e) {
    // ESC键关闭模态框
    if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal.show');
        if (openModal) {
            openModal.classList.remove('show');
        }
    }
    
    // Ctrl+U 打开上传框
    if (e.ctrlKey && e.key === 'u') {
        e.preventDefault();
        showUploadModal();
    }
    
    // Ctrl+F 聚焦搜索框
    if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        document.getElementById('search-input').focus();
    }
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 节流函数
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// PWA支持（渐进式Web应用）
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(() => console.log('Service Worker注册成功'))
            .catch(() => console.log('Service Worker注册失败'));
    });
}
