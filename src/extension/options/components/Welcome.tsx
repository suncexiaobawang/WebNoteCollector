// Welcome Component for First-time Users
// Provides guidance for initial setup and data management

import React, { useState } from 'react';
import { BookmarkIcon, TagIcon, SettingsIcon, CheckIcon } from 'lucide-react';

interface WelcomeProps {
  onComplete: () => void;
}

export const Welcome: React.FC<WelcomeProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const steps = [
    {
      id: 0,
      title: '欢迎使用 WebNoteCollector',
      description: '感谢您安装我们的扩展！让我们快速了解如何使用它来管理您的网页收藏。',
      icon: <BookmarkIcon className="w-12 h-12 text-blue-600" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600">
            WebNoteCollector 是一个强大的网页收藏管理工具，帮助您：
          </p>
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-center">
              <CheckIcon className="w-4 h-4 text-green-500 mr-2" />
              快速收藏网页到浏览器书签
            </li>
            <li className="flex items-center">
              <CheckIcon className="w-4 h-4 text-green-500 mr-2" />
              添加个人笔记和标签
            </li>
            <li className="flex items-center">
              <CheckIcon className="w-4 h-4 text-green-500 mr-2" />
              智能搜索和分类管理
            </li>
            <li className="flex items-center">
              <CheckIcon className="w-4 h-4 text-green-500 mr-2" />
              数据本地存储，保护隐私
            </li>
          </ul>
        </div>
      )
    },
    {
      id: 1,
      title: '数据存储说明',
      description: '了解您的数据如何安全存储在本地。',
      icon: <SettingsIcon className="w-12 h-12 text-green-600" />,
      content: (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-2">🔒 数据存储位置</h4>
            <ul className="space-y-2 text-blue-700 text-sm">
              <li><strong>浏览器书签：</strong>网页链接直接保存到Chrome浏览器书签</li>
              <li><strong>本地存储：</strong>笔记、标签等扩展数据保存在浏览器本地存储(IndexedDB)</li>
              <li><strong>隐私保护：</strong>所有数据仅存储在您的设备上，不会上传到任何服务器</li>
            </ul>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-semibold text-yellow-800 mb-2">💡 重要提示</h4>
            <p className="text-yellow-700 text-sm">
              请定期备份您的数据。您可以在"数据管理"页面导出所有收藏和笔记。
            </p>
          </div>
        </div>
      )
    },
    {
      id: 2,
      title: '如何使用收藏功能',
      description: '学习如何快速收藏网页并添加笔记。',
      icon: <BookmarkIcon className="w-12 h-12 text-purple-600" />,
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-800 mb-2">📌 收藏网页</h4>
              <ol className="space-y-1 text-sm text-gray-600">
                <li>1. 访问任意网页</li>
                <li>2. 点击页面右下角的悬浮收藏按钮</li>
                <li>3. 网页将自动保存到浏览器书签</li>
              </ol>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-800 mb-2">📝 添加笔记</h4>
              <ol className="space-y-1 text-sm text-gray-600">
                <li>1. 点击扩展图标打开弹窗</li>
                <li>2. 在收藏列表中找到网页</li>
                <li>3. 点击编辑添加个人笔记和标签</li>
              </ol>
            </div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-700 text-sm">
              <strong>提示：</strong>首次点击收藏按钮会自动打开此设置页面，之后就可以正常使用收藏功能了。
            </p>
          </div>
        </div>
      )
    },
    {
      id: 3,
      title: '标签管理',
      description: '创建和管理标签来组织您的收藏。',
      icon: <TagIcon className="w-12 h-12 text-orange-600" />,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600">
            使用标签可以更好地组织和查找您的收藏：
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-800">🏷️ 创建标签</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• 在"标签管理"页面创建新标签</li>
                <li>• 设置标签名称和颜色</li>
                <li>• 为收藏添加相关标签</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-800">🔍 使用标签</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• 在弹窗中按标签筛选收藏</li>
                <li>• 快速找到相关内容</li>
                <li>• 支持多标签组合搜索</li>
              </ul>
            </div>
          </div>
        </div>
      )
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCompletedSteps(prev => [...prev, currentStep]);
      setCurrentStep(currentStep + 1);
    } else {
      setCompletedSteps(prev => [...prev, currentStep]);
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepClick = (stepId: number) => {
    setCurrentStep(stepId);
  };

  const currentStepData = steps[currentStep];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">WebNoteCollector</h1>
              <p className="text-blue-100 mt-1">初始化设置向导</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-blue-100">步骤</div>
              <div className="text-xl font-bold">{currentStep + 1} / {steps.length}</div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-gray-200 h-2">
          <div 
            className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>

        {/* Step Navigation */}
        <div className="flex justify-center py-4 bg-gray-50 border-b">
          {steps.map((step, index) => (
            <button
              key={step.id}
              onClick={() => handleStepClick(index)}
              className={`mx-2 w-8 h-8 rounded-full text-sm font-medium transition-all duration-200 ${
                index === currentStep
                  ? 'bg-blue-600 text-white'
                  : completedSteps.includes(index)
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-300 text-gray-600 hover:bg-gray-400'
              }`}
            >
              {completedSteps.includes(index) ? '✓' : index + 1}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              {currentStepData.icon}
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              {currentStepData.title}
            </h2>
            <p className="text-gray-600">
              {currentStepData.description}
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            {currentStepData.content}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-8 py-6 flex justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className="px-6 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            上一步
          </button>
          
          <div className="flex space-x-3">
            <button
              onClick={onComplete}
              className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              跳过向导
            </button>
            <button
              onClick={handleNext}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
            >
              {currentStep === steps.length - 1 ? '完成设置' : '下一步'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Welcome;