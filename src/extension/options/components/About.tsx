// About Component for Options
// Displays extension information, version, and links

import React from 'react';

export const About: React.FC = () => {
  const extensionVersion = '1.0.0';
  const buildDate = new Date().toLocaleDateString();

  const features = [
    {
      icon: '🔖',
      title: 'Smart Bookmarking',
      description: 'Save web pages with automatic content extraction and metadata'
    },
    {
      icon: '🏷️',
      title: 'AI-Powered Tagging',
      description: 'Intelligent tag suggestions based on content analysis'
    },
    {
      icon: '🔍',
      title: 'Advanced Search',
      description: 'Find bookmarks quickly with powerful search and filtering'
    },
    {
      icon: '📱',
      title: 'Cross-Device Sync',
      description: 'Access your bookmarks across all your devices'
    },
    {
      icon: '📊',
      title: 'Analytics & Insights',
      description: 'Track your reading habits and bookmark statistics'
    },
    {
      icon: '🔒',
      title: 'Privacy First',
      description: 'Your data stays local with optional encrypted backups'
    }
  ];

  const links = [
    {
      title: 'GitHub Repository',
      url: 'https://github.com/your-username/WebNoteCollector',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
        </svg>
      )
    },
    {
      title: 'Documentation',
      url: 'https://webnote-collector.docs.com',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    {
      title: 'Support & Feedback',
      url: 'https://github.com/your-username/WebNoteCollector/issues',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      title: 'Privacy Policy',
      url: 'https://webnote-collector.com/privacy',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      )
    }
  ];

  const technologies = [
    'React', 'TypeScript', 'Tailwind CSS', 'IndexedDB', 'Chrome Extensions API', 'OpenAI API'
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl mx-auto mb-4 flex items-center justify-center">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">WebNote Collector</h1>
        <p className="text-gray-600 mt-2">Smart bookmark management with AI-powered organization</p>
        <div className="flex items-center justify-center space-x-4 mt-4 text-sm text-gray-500">
          <span>Version {extensionVersion}</span>
          <span>•</span>
          <span>Built on {buildDate}</span>
        </div>
      </div>

      {/* Features */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl mb-3">{feature.icon}</div>
              <h3 className="font-medium text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Technology Stack */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Built With</h2>
        <div className="flex flex-wrap gap-2">
          {technologies.map((tech, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Links */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Links & Resources</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {links.map((link, index) => (
            <a
              key={index}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
            >
              <div className="text-blue-600 mr-3">
                {link.icon}
              </div>
              <div>
                <h3 className="font-medium text-gray-900">{link.title}</h3>
              </div>
              <svg className="w-4 h-4 text-gray-400 ml-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          ))}
        </div>
      </div>

      {/* Developer Info */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">About the Developer</h2>
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
            WN
          </div>
          <div className="flex-1">
            <h3 className="font-medium text-gray-900">WebNote Collector Team</h3>
            <p className="text-gray-600 mt-1">
              We're passionate about creating tools that help people organize and manage their digital knowledge. 
              WebNote Collector was born from our own need for a better way to save and organize web content.
            </p>
            <div className="flex items-center space-x-4 mt-3 text-sm">
              <a href="mailto:support@webnote-collector.com" className="text-blue-600 hover:text-blue-800">
                Contact Us
              </a>
              <a href="https://twitter.com/webnotecollector" className="text-blue-600 hover:text-blue-800">
                Follow on Twitter
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* License & Credits */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">License & Credits</h2>
        <div className="space-y-4 text-sm text-gray-600">
          <div>
            <h3 className="font-medium text-gray-900 mb-1">License</h3>
            <p>This extension is released under the MIT License. See the GitHub repository for full license details.</p>
          </div>
          <div>
            <h3 className="font-medium text-gray-900 mb-1">Third-Party Libraries</h3>
            <p>We use several open-source libraries to make this extension possible. Full attribution can be found in our GitHub repository.</p>
          </div>
          <div>
            <h3 className="font-medium text-gray-900 mb-1">Icons</h3>
            <p>Icons provided by Lucide React and Heroicons.</p>
          </div>
        </div>
      </div>

      {/* Changelog */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Updates</h2>
        <div className="space-y-4">
          <div className="border-l-4 border-blue-500 pl-4">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-medium text-gray-900">Version 1.0.0</h3>
              <span className="text-sm text-gray-500">{buildDate}</span>
            </div>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Initial release with core bookmarking features</li>
              <li>• AI-powered tag suggestions</li>
              <li>• Advanced search and filtering</li>
              <li>• Data import/export functionality</li>
              <li>• Responsive design for all screen sizes</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-sm text-gray-500 py-4">
        <p>Made with ❤️ for better web content organization</p>
        <p className="mt-1">© 2024 WebNote Collector. All rights reserved.</p>
      </div>
    </div>
  );
};

export default About;