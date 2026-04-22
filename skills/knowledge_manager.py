#!/usr/bin/env python3
"""
知识管理Skill - 自动处理文章归档
"""
import os
import json
import hashlib
from datetime import datetime
from pathlib import Path

class KnowledgeManager:
    def __init__(self, config_path='../config.json'):
        with open(config_path, 'r') as f:
            self.config = json.load(f)
        
    def download_article(self, url):
        """下载文章内容"""
        import requests
        from bs4 import BeautifulSoup
        
        response = requests.get(url, headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
        
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # 提取标题和内容
        title = soup.find('h1').text if soup.find('h1') else 'untitled'
        content = soup.find('article').text if soup.find('article') else response.text
        
        # 生成唯一ID
        article_id = hashlib.md5(url.encode()).hexdigest()[:8]
        
        return {
            'id': article_id,
            'title': title.strip(),
            'url': url,
            'content': content,
            'timestamp': datetime.now().isoformat()
        }
    
    def organize_knowledge(self, article):
        """整理知识内容"""
        # 提取关键词（简单实现）
words = article['content'].split()[:100]
        keywords = list(set([w for w in words if len(w) > 3]))[:10]
        
        # 分类（基于标题关键词）
        categories = {
            '技术': ['python', 'code', '开发', '编程'],
            'AI': ['ai', '机器学习', '深度学习', 'openclaw'],
            '工具': ['工具', '效率', '自动化']
        }
        
        category = '其他'
        for cat, keys in categories.items():
            if any(k in article['title'].lower() for k in keys):
                category = cat
                break
        
        return {
            'category': category,
            'keywords': keywords,
            'summary': article['content'][:200] + '...',
            'word_count': len(article['content'])
        }
    
    def save_to_markdown(self, article, metadata):
        """保存为Markdown格式"""
        filename = f"{article['timestamp'][:10]}_{article['id']}.md"
        filepath = Path(self.config['processed_path']) / filename
        
        content = f"""---
id: {article['id']}
title: {article['title']}
url: {article['url']}
category: {metadata['category']}
keywords: {', '.join(metadata['keywords'])}
date: {article['timestamp']}
---

# {article['title']}

## 摘要
{metadata['summary']}

## 关键词
{', '.join(metadata['keywords'])}

## 原文内容
{article['content']}

---
*自动归档时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}*
"""
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        
        return filepath
if __name__ == '__main__':
    km = KnowledgeManager()
    # 测试
    test_url = "https://example.com/article"
    article = km.download_article(test_url)
    metadata = km.organize_knowledge(article)
    filepath = km.save_to_markdown(article, metadata)
    print(f"文章已保存: {filepath}")
