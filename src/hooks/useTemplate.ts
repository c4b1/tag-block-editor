import { Descendant } from 'slate';
import { SlateNode, CustomElement, CustomText, VariableElement } from '../types/template';

// 型ガード関数
export const isVariableElement = (node: SlateNode): node is VariableElement => {
  return 'type' in node && node.type === 'variable';
};

export const isCustomText = (node: SlateNode): node is CustomText => {
  return 'text' in node;
};

export const isCustomElement = (node: SlateNode): node is CustomElement => {
  return 'children' in node;
};

export const useTemplate = () => {
  const serializeToTemplate = (nodes: Descendant[]): string => {
    return nodes.map(n => serializeNode(n as SlateNode)).join('');
  };

  const serializeNode = (node: SlateNode): string => {
    if (isVariableElement(node)) {
      return `{{ ${node.variable} }}`;
    }

    if (isCustomText(node)) {
      return node.text;
    }

    if (isCustomElement(node)) {
      return node.children.map(n => serializeNode(n)).join('');
    }

    return '';
  };

  const deserializeTemplate = (text: string): Descendant[] => {
    const regex = /\{\{\s*([^}]+)\s*\}\}/g;
    const nodes: Array<{ type: string; children?: any[]; variable?: string; text?: string }> = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        const textBeforeVariable = text.slice(lastIndex, match.index);
        if (textBeforeVariable) {
          nodes.push({
            type: 'paragraph',
            children: [{ text: textBeforeVariable }]
          });
        }
      }

      nodes.push({
        type: 'variable',
        variable: match[1].trim(),
        children: [{ text: '' }]
      });

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      const remainingText = text.slice(lastIndex);
      if (remainingText) {
        nodes.push({
          type: 'paragraph',
          children: [{ text: remainingText }]
        });
      }
    }

    if (nodes.length === 0) {
      return [{
        type: 'paragraph',
        children: [{ text: '' }]
      }];
    }

    const paragraphs: Array<{ type: string; children: any[] }> = [];
    let currentParagraph = {
      type: 'paragraph',
      children: [] as any[]
    };

    nodes.forEach(node => {
      if (node.type === 'variable') {
        currentParagraph.children.push(node);
      } else if (node.children) {
        const lines = node.children[0].text.split('\n');
        lines.forEach((line: string, index: number) => {
          if (index > 0) {
            if (currentParagraph.children.length > 0) {
              paragraphs.push(currentParagraph);
            }
            currentParagraph = {
              type: 'paragraph',
              children: []
            };
          }
          if (line || currentParagraph.children.length > 0) {
            currentParagraph.children.push({ text: line });
          }
        });
      }
    });

    if (currentParagraph.children.length > 0) {
      paragraphs.push(currentParagraph);
    }

    return paragraphs.length > 0 ? paragraphs as Descendant[] : [{
      type: 'paragraph',
      children: [{ text: '' }]
    }];
  };

  return {
    serializeToTemplate,
    deserializeTemplate
  };
};
