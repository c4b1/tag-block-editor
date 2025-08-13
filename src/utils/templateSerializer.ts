import { Descendant } from 'slate';

type VariableElement = {
  type: 'variable'
  variable: string
  children: CustomText[]
}

type ParagraphElement = {
  type: 'paragraph'
  children: (CustomText | VariableElement)[]
}

type CustomElement = VariableElement | ParagraphElement

type CustomText = {
  text: string
}

type SlateNode = CustomElement | CustomText

export const serializeToTemplate = (nodes: Descendant[]): string => {
  return nodes.map(n => serializeNode(n)).join('');
};

const serializeNode = (node: SlateNode): string => {
  if (node.type === 'variable') {
    return `{{ ${node.variable} }}`;
  }

  if (node.text !== undefined) {
    return node.text;
  }

  if (node.children) {
    return node.children.map(n => serializeNode(n)).join('');
  }

  return '';
};

export const deserializeTemplate = (text: string): Descendant[] => {
  const regex = /\{\{\s*([^}]+)\s*\}\}/g;
  const nodes = [];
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

  const paragraphs = [];
  let currentParagraph = {
    type: 'paragraph',
    children: []
  };

  nodes.forEach(node => {
    if (node.type === 'variable') {
      currentParagraph.children.push(node);
    } else {
      const lines = node.children[0].text.split('\n');
      lines.forEach((line, index) => {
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

  return paragraphs.length > 0 ? paragraphs : [{
    type: 'paragraph',
    children: [{ text: '' }]
  }];
};