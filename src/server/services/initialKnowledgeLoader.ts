/**
 * Initial Knowledge Loader
 * 内置知识库加载服务
 * 在服务器启动时将内置知识库数据加载到向量存储中
 */

import * as fs from 'fs';
import * as path from 'path';
import { getVectorStore } from './vectorStoreService';
import { ModelScopeService } from './modelscopeService';

/**
 * 知识库项接口
 */
interface KnowledgeItem {
  id: string;
  title?: string;
  name?: string;
  question?: string;
  description?: string;
  content?: string;
  category?: string;
  [key: string]: any;
}

/**
 * 内置知识库加载器
 */
export class InitialKnowledgeLoader {
  private vectorStore = getVectorStore();
  private knowledgeDir: string;

  constructor(knowledgeDir?: string) {
    this.knowledgeDir = knowledgeDir || path.join(process.cwd(), 'data', 'knowledge');
  }

  /**
   * 加载所有内置知识库
   */
  async loadAllKnowledge(apiKey: string): Promise<void> {
    console.log('[Knowledge Loader] 开始加载内置知识库...');

    try {
      // 检查知识库目录是否存在
      if (!fs.existsSync(this.knowledgeDir)) {
        console.log('[Knowledge Loader] 知识库目录不存在，跳过加载');
        return;
      }

      // 加载各种知识库文件
      await this.loadCareers(apiKey);
      await this.loadIndustries(apiKey);
      await this.loadInterview(apiKey);
      await this.loadSkills(apiKey);

      console.log('[Knowledge Loader] 内置知识库加载完成');
    } catch (error) {
      console.error('[Knowledge Loader] 加载知识库时出错:', error);
    }
  }

  /**
   * 加载职业信息
   */
  private async loadCareers(apiKey: string): Promise<void> {
    const filePath = path.join(this.knowledgeDir, 'careers.json');

    if (!fs.existsSync(filePath)) {
      console.log('[Knowledge Loader] careers.json 不存在，跳过');
      return;
    }

    try {
      const data = fs.readFileSync(filePath, 'utf-8');
      const careers: KnowledgeItem[] = JSON.parse(data);

      console.log(`[Knowledge Loader] 加载 ${careers.length} 个职业信息...`);

      for (const career of careers) {
        // 构建知识库文本内容
        const content = this.buildCareerContent(career);

        // 添加到向量存储
        await this.vectorStore.addDocument(
          {
            id: `career_${career.id}`,
            content,
            metadata: {
              filename: 'careers.json',
              category: career.category || 'career',
              title: career.title,
              type: 'career'
            }
          },
          apiKey
        );
      }

      console.log(`[Knowledge Loader] 成功加载 ${careers.length} 个职业信息`);
    } catch (error) {
      console.error('[Knowledge Loader] 加载职业信息失败:', error);
    }
  }

  /**
   * 加载行业信息
   */
  private async loadIndustries(apiKey: string): Promise<void> {
    const filePath = path.join(this.knowledgeDir, 'industries.json');

    if (!fs.existsSync(filePath)) {
      console.log('[Knowledge Loader] industries.json 不存在，跳过');
      return;
    }

    try {
      const data = fs.readFileSync(filePath, 'utf-8');
      const industries: KnowledgeItem[] = JSON.parse(data);

      console.log(`[Knowledge Loader] 加载 ${industries.length} 个行业信息...`);

      for (const industry of industries) {
        const content = this.buildIndustryContent(industry);

        await this.vectorStore.addDocument(
          {
            id: `industry_${industry.id}`,
            content,
            metadata: {
              filename: 'industries.json',
              category: 'industry',
              title: industry.name,
              type: 'industry'
            }
          },
          apiKey
        );
      }

      console.log(`[Knowledge Loader] 成功加载 ${industries.length} 个行业信息`);
    } catch (error) {
      console.error('[Knowledge Loader] 加载行业信息失败:', error);
    }
  }

  /**
   * 加载面试题库
   */
  private async loadInterview(apiKey: string): Promise<void> {
    const filePath = path.join(this.knowledgeDir, 'interview.json');

    if (!fs.existsSync(filePath)) {
      console.log('[Knowledge Loader] interview.json 不存在，跳过');
      return;
    }

    try {
      const data = fs.readFileSync(filePath, 'utf-8');
      const interviews: KnowledgeItem[] = JSON.parse(data);

      console.log(`[Knowledge Loader] 加载 ${interviews.length} 个面试问题...`);

      for (const interview of interviews) {
        const content = this.buildInterviewContent(interview);

        await this.vectorStore.addDocument(
          {
            id: `interview_${interview.id}`,
            content,
            metadata: {
              filename: 'interview.json',
              category: interview.category || 'interview',
              question: interview.question,
              type: 'interview'
            }
          },
          apiKey
        );
      }

      console.log(`[Knowledge Loader] 成功加载 ${interviews.length} 个面试问题`);
    } catch (error) {
      console.error('[Knowledge Loader] 加载面试题库失败:', error);
    }
  }

  /**
   * 加载技能要求
   */
  private async loadSkills(apiKey: string): Promise<void> {
    const filePath = path.join(this.knowledgeDir, 'skills.json');

    if (!fs.existsSync(filePath)) {
      console.log('[Knowledge Loader] skills.json 不存在，跳过');
      return;
    }

    try {
      const data = fs.readFileSync(filePath, 'utf-8');
      const skills: KnowledgeItem[] = JSON.parse(data);

      console.log(`[Knowledge Loader] 加载 ${skills.length} 个技能要求...`);

      for (const skill of skills) {
        const content = this.buildSkillContent(skill);

        await this.vectorStore.addDocument(
          {
            id: `skill_${skill.id}`,
            content,
            metadata: {
              filename: 'skills.json',
              category: 'skills',
              title: skill.name,
              type: 'skill'
            }
          },
          apiKey
        );
      }

      console.log(`[Knowledge Loader] 成功加载 ${skills.length} 个技能要求`);
    } catch (error) {
      console.error('[Knowledge Loader] 加载技能要求失败:', error);
    }
  }

  /**
   * 构建职业信息文本内容
   */
  private buildCareerContent(career: any): string {
    const parts: string[] = [];

    parts.push(`# ${career.title}`);
    parts.push(`\n${career.description}`);

    if (career.skills) {
      parts.push(`\n\n## 核心技能`);
      parts.push(`\n${career.skills.join('、')}`);
    }

    if (career.salary) {
      parts.push(`\n\n## 薪资范围`);
      parts.push(`\n${career.salary}`);
    }

    if (career.pros) {
      parts.push(`\n\n## 优势`);
      parts.push(`\n${career.pros.join('；')}`);
    }

    if (career.cons) {
      parts.push(`\n\n## 挑战`);
      parts.push(`\n${career.cons.join('；')}`);
    }

    if (career.development_path) {
      parts.push(`\n\n## 发展路径`);
      parts.push(`\n${career.development_path}`);
    }

    if (career.learning_path) {
      parts.push(`\n\n## 学习路径`);
      parts.push(`\n${career.learning_path}`);
    }

    if (career.daily_work) {
      parts.push(`\n\n## 日常工作`);
      parts.push(`\n${career.daily_work.join('、')}`);
    }

    return parts.join('');
  }

  /**
   * 构建行业信息文本内容
   */
  private buildIndustryContent(industry: any): string {
    const parts: string[] = [];

    parts.push(`# ${industry.name}`);
    parts.push(`\n## 行业趋势`);
    parts.push(`\n${industry.trends}`);

    parts.push(`\n\n## 就业前景`);
    parts.push(`\n${industry.employment_outlook}`);

    if (industry.key_skills) {
      parts.push(`\n\n## 关键技能`);
      parts.push(`\n${industry.key_skills.join('、')}`);
    }

    if (industry.hot_positions) {
      parts.push(`\n\n## 热门职位`);
      parts.push(`\n${industry.hot_positions.join('、')}`);
    }

    if (industry.salary_range) {
      parts.push(`\n\n## 薪资范围`);
      parts.push(`\n${industry.salary_range}`);
    }

    if (industry.major_cities) {
      parts.push(`\n\n## 主要城市`);
      parts.push(`\n${industry.major_cities.join('、')}`);
    }

    if (industry.challenges) {
      parts.push(`\n\n## 挑战`);
      parts.push(`\n${industry.challenges.join('；')}`);
    }

    if (industry.opportunities) {
      parts.push(`\n\n## 机遇`);
      parts.push(`\n${industry.opportunities.join('；')}`);
    }

    if (industry.representative_companies) {
      parts.push(`\n\n## 代表企业`);
      parts.push(`\n${industry.representative_companies.join('、')}`);
    }

    return parts.join('');
  }

  /**
   * 构建面试问题文本内容
   */
  private buildInterviewContent(interview: any): string {
    const parts: string[] = [];

    parts.push(`# ${interview.question}`);
    parts.push(`\n**分类**: ${interview.category}`);

    parts.push(`\n\n## 回答技巧`);
    parts.push(`\n${interview.tips}`);

    if (interview.example_answer) {
      parts.push(`\n\n## 参考回答`);
      parts.push(`\n${interview.example_answer}`);
    }

    if (interview.common_mistakes) {
      parts.push(`\n\n## 常见错误`);
      parts.push(`\n${interview.common_mistakes.join('；')}`);
    }

    return parts.join('');
  }

  /**
   * 构建技能要求数据文本内容
   */
  private buildSkillContent(skill: any): string {
    const parts: string[] = [];

    parts.push(`# ${skill.name}`);
    parts.push(`\n${skill.description}`);
    parts.push(`\n**重要程度**: ${skill.importance}`);

    if (skill.assessment_criteria) {
      parts.push(`\n\n## 评估标准`);
      parts.push(`\n${skill.assessment_criteria.join('；')}`);
    }

    if (skill.learning_path) {
      parts.push(`\n\n## 学习路径`);
      parts.push(`\n${skill.learning_path}`);
    }

    if (skill.time_estimate) {
      parts.push(`\n\n## 时间估算`);
      parts.push(`\n${skill.time_estimate}`);
    }

    if (skill.learning_resources) {
      parts.push(`\n\n## 学习资源`);

      const resources = skill.learning_resources;
      if (resources.online_courses && resources.online_courses.length > 0) {
        parts.push(`\n### 在线课程`);
        parts.push(`\n${resources.online_courses.join('、')}`);
      }

      if (resources.books && resources.books.length > 0) {
        parts.push(`\n### 推荐书籍`);
        parts.push(`\n${resources.books.join('、')}`);
      }

      if (resources.practice && resources.practice.length > 0) {
        parts.push(`\n### 实践方式`);
        parts.push(`\n${resources.practice.join('、')}`);
      }
    }

    if (skill.career_applications) {
      parts.push(`\n\n## 应用职业`);
      parts.push(`\n${skill.career_applications.join('、')}`);
    }

    if (skill.certifications) {
      parts.push(`\n\n## 相关认证`);
      parts.push(`\n${skill.certifications.join('、')}`);
    }

    return parts.join('');
  }

  /**
   * 检查是否需要加载知识库
   * 如果向量存储为空，返回true
   */
  needsLoading(): boolean {
    const docs = this.vectorStore.getAllDocuments();
    return docs.length === 0;
  }
}

// 导出单例
let loaderInstance: InitialKnowledgeLoader | null = null;

export const getKnowledgeLoader = (knowledgeDir?: string): InitialKnowledgeLoader => {
  if (!loaderInstance) {
    loaderInstance = new InitialKnowledgeLoader(knowledgeDir);
  }
  return loaderInstance;
};

export default InitialKnowledgeLoader;
