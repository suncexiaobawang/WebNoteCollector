import { VERSION } from '../config/version';

export default function Home() {
  const handleStorageLocationClick = async () => {
    try {
      // 使用 File System Access API 选择文件夹
      if ('showDirectoryPicker' in window) {
        const directoryHandle = await (window as any).showDirectoryPicker();
        const storagePath = directoryHandle.name;
        
        // 保存选择的路径到本地存储
        localStorage.setItem('noteStoragePath', storagePath);
        
        alert(`✅ 存储位置设置成功！\n\n选择的位置：${storagePath}\n\n您的笔记数据将保存在此位置。`);
      } else {
        // 降级处理：显示手动设置说明
        alert(`📁 选择本地存储位置\n\n由于浏览器限制，请手动设置存储位置：\n\n1. 在浏览器设置中找到"下载"选项\n2. 设置默认下载位置\n3. 您的笔记数据将保存在该位置\n\n注意：数据会自动同步到浏览器本地存储。`);
      }
    } catch (error) {
      if ((error as any).name !== 'AbortError') {
        alert('❌ 设置存储位置失败，请重试。');
      }
    }
  };

  const handleDocsClick = () => {
    alert(`WebNoteCollector 使用说明：\n\n✨ 主要功能：\n• 一键收藏网页内容\n• AI智能标签生成\n• 本地数据存储\n• 全文搜索功能\n\n🚀 使用方法：\n• 点击插件图标打开收藏面板\n• 在网页上悬停显示收藏按钮\n• 在设置页面管理收藏内容\n\n📱 支持浏览器：Chrome、Edge`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      {/* 版本号显示 */}
      <div className="fixed top-4 right-4 z-10">
        <div className="bg-white/80 backdrop-blur-sm rounded-lg px-3 py-1 shadow-sm border border-gray-200">
          <span className="text-sm font-medium text-gray-600">{VERSION.full}</span>
        </div>
      </div>
      
      <div className="max-w-4xl mx-auto text-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <div className="mb-8">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-4">
              WebNoteCollector
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              智能网页收藏管理插件
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-blue-50 rounded-lg p-6">
              <div className="text-3xl mb-3">📚</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">智能收藏</h3>
              <p className="text-gray-600 text-sm">一键收藏网页，自动提取内容和生成标签</p>
            </div>
            
            <div className="bg-green-50 rounded-lg p-6">
              <div className="text-3xl mb-3">🏷️</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">AI标签</h3>
              <p className="text-gray-600 text-sm">基于内容智能生成标签，便于分类管理</p>
            </div>
            
            <div className="bg-purple-50 rounded-lg p-6">
              <div className="text-3xl mb-3">🔍</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">快速搜索</h3>
              <p className="text-gray-600 text-sm">全文搜索，快速找到需要的收藏内容</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <p className="text-gray-600">
              这是WebNoteCollector的开发预览页面
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={handleStorageLocationClick}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                选择本地存储位置
              </button>
              <button 
                onClick={handleDocsClick}
                className="border border-gray-300 hover:border-gray-400 text-gray-700 px-6 py-3 rounded-lg font-medium transition-colors"
              >
                查看文档
              </button>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              开发服务器运行在 <code className="bg-gray-100 px-2 py-1 rounded">http://localhost:3000</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}