/**
 * Knowledge Routes
 */

import { Router } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import { getVectorStore } from '../services/vectorStoreService';
import ragService from '../services/ragService';
import { getKnowledgeLoader } from '../services/initialKnowledgeLoader';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });
const vectorStore = getVectorStore();

/**
 * POST /api/knowledge/init
 * 手动初始化知识库（用于调试）
 */
router.post('/init', async (req, res) => {
  try {
    const { apiKey } = req.body;

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: '请提供API密钥'
      });
    }

    const loader = getKnowledgeLoader();

    // 检查是否需要加载
    if (!loader.needsLoading()) {
      const docs = vectorStore.getAllDocuments();
      return res.json({
        success: true,
        message: '知识库已存在',
        data: {
          totalDocuments: docs.length
        }
      });
    }

    // 加载知识库
    await loader.loadAllKnowledge(apiKey);

    const stats = ragService.getKnowledgeStats();

    res.json({
      success: true,
      message: '知识库初始化成功',
      data: {
        totalDocuments: stats.totalDocuments,
        categories: stats.categories
      }
    });
  } catch (error: any) {
    console.error('Knowledge Init Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '知识库初始化失败'
    });
  }
});

/**
 * POST /api/knowledge/upload
 * Upload knowledge base file
 */
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { file } = req;
    const { category, apiKey } = req.body;

    if (!file) {
      return res.status(400).json({
        success: false,
        error: '请上传文件'
      });
    }

    if (!apiKey) {
      return res.status(400).json({
        success: false,
        error: '请提供API密钥'
      });
    }

    // File type processing
    const ext = path.extname(file.originalname).toLowerCase();
    let chunks: any[] = [];

    switch (ext) {
      case '.txt':
      case '.md':
        chunks = await processTextFile(file, category || 'general');
        break;
      case '.pdf':
        chunks = await processPdfFile(file, category || 'general');
        break;
      case '.docx':
        chunks = await processDocxFile(file, category || 'general');
        break;
      default:
        return res.status(400).json({
          success: false,
          error: '不支持的文件类型。支持的格式：.txt, .md, .pdf, .docx'
        });
    }

    // Add to vector store
    const documents = chunks.map(chunk => ({
      id: uuidv4(),
      content: chunk.content,
      metadata: chunk.metadata
    }));

    await vectorStore.addDocuments(documents, apiKey);

    res.json({
      success: true,
      data: {
        filename: file.originalname,
        chunksCount: chunks.length,
        category: category || 'general'
      }
    });
  } catch (error: any) {
    console.error('Upload Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '文件上传失败'
    });
  }
});

/**
 * GET /api/knowledge/stats
 * Get knowledge base statistics
 */
router.get('/stats', (req, res) => {
  try {
    const stats = ragService.getKnowledgeStats();

    res.json({
      success: true,
      data: stats
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/knowledge/:id
 * Delete knowledge base document
 */
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    vectorStore.deleteDocument(id);

    res.json({
      success: true,
      message: '文档删除成功'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * DELETE /api/knowledge/clear
 * Clear all knowledge base
 */
router.delete('/clear', (req, res) => {
  try {
    vectorStore.clear();

    res.json({
      success: true,
      message: '知识库已清空'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Helper functions for file processing

async function processTextFile(
  file: Express.Multer.File,
  category: string
): Promise<any[]> {
  const content = file.buffer.toString('utf-8');
  return chunkText(content, {
    filename: file.originalname,
    category,
    fileType: 'text'
  });
}

async function processPdfFile(
  file: Express.Multer.File,
  category: string
): Promise<any[]> {
  // Simple PDF processing - for full support, install pdf-parse
  // For now, extract text as best as possible
  try {
    const pdfParse = require('pdf-parse');
    const data = await pdfParse(file.buffer);
    const content = data.text;
    return chunkText(content, {
      filename: file.originalname,
      category,
      fileType: 'pdf',
      pageCount: data.numpages
    });
  } catch (error) {
    // If pdf-parse is not installed, return a basic chunk
    console.warn('pdf-parse not installed, using basic text extraction');
    const content = file.buffer.toString('utf-8').replace(/[^\x20-\x7E\u4e00-\u9fa5]/g, ' ');
    return chunkText(content, {
      filename: file.originalname,
      category,
      fileType: 'pdf'
    });
  }
}

async function processDocxFile(
  file: Express.Multer.File,
  category: string
): Promise<any[]> {
  // Simple DOCX processing - for full support, install mammoth
  try {
    const mammoth = require('mammoth');
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    const content = result.value;
    return chunkText(content, {
      filename: file.originalname,
      category,
      fileType: 'docx'
    });
  } catch (error) {
    console.warn('mammoth not installed, using basic text extraction');
    const content = file.buffer.toString('utf-8');
    return chunkText(content, {
      filename: file.originalname,
      category,
      fileType: 'docx'
    });
  }
}

function chunkText(text: string, metadata: any): any[] {
  const chunks: any[] = [];
  const maxChunkSize = 500;

  // Clean text
  const cleanText = text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // Split by paragraphs
  const paragraphs = cleanText.split(/\n\n+/);

  let currentChunk = '';
  let chunkIndex = 0;

  for (const paragraph of paragraphs) {
    if (paragraph.length > maxChunkSize) {
      if (currentChunk) {
        chunks.push({
          content: currentChunk.trim(),
          chunkIndex: chunkIndex++,
          metadata
        });
        currentChunk = '';
      }

      // Split long paragraph
      const words = paragraph.split(/\s+/);
      let tempChunk = '';

      for (const word of words) {
        if ((tempChunk + ' ' + word).length > maxChunkSize) {
          if (tempChunk) {
            chunks.push({
              content: tempChunk.trim(),
              chunkIndex: chunkIndex++,
              metadata
            });
          }
          tempChunk = word;
        } else {
          tempChunk += (tempChunk ? ' ' : '') + word;
        }
      }

      if (tempChunk) {
        currentChunk = tempChunk;
      }
    } else {
      if ((currentChunk + '\n\n' + paragraph).length > maxChunkSize) {
        if (currentChunk) {
          chunks.push({
            content: currentChunk.trim(),
            chunkIndex: chunkIndex++,
            metadata
          });
        }
        currentChunk = paragraph;
      } else {
        currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
      }
    }
  }

  if (currentChunk) {
    chunks.push({
      content: currentChunk.trim(),
      chunkIndex: chunkIndex,
      metadata
    });
  }

  return chunks;
}

export default router;
