// 版本配置文件
// 每次更新时需要手动增加第三位版本号

export const VERSION = {
  major: 0,
  minor: 0,
  patch: 2,
  get full() {
    return `V${this.major}.${this.minor}.${this.patch}`;
  }
};

// 版本更新说明：
// - major: 主版本号，重大功能更新或架构变更时增加
// - minor: 次版本号，新功能添加时增加
// - patch: 修订版本号，bug修复、优化改进时增加
//
// 更新规则：
// 1. 每次代码修改、优化、bug修复时，patch版本号+1
// 2. 添加新功能时，minor版本号+1，patch重置为0
// 3. 重大更新时，major版本号+1，minor和patch重置为0