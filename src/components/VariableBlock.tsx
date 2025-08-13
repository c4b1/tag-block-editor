import React, { useEffect, useState } from 'react';
import { useSlate, useSlateStatic, ReactEditor } from 'slate-react';
import { Transforms, Editor, Range, Point } from 'slate';
import styles from './VariableBlock.module.css';

type VariableElement = {
  type: 'variable'
  variable: string
  children: any[]
}

interface VariableBlockProps {
  attributes: any
  children: React.ReactNode
  element: VariableElement
}

const VariableBlock: React.FC<VariableBlockProps> = ({ attributes, children, element }) => {
  const editor = useSlateStatic();
  const slateEditor = useSlate();
  const [isAdjacent, setIsAdjacent] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const { selection } = slateEditor;
      if (!selection || !Range.isCollapsed(selection)) {
        setIsAdjacent(false);
        return;
      }

      try {
        const elementPath = ReactEditor.findPath(slateEditor, element);
        const elementRange = Editor.range(slateEditor, elementPath);
        
        // Check if cursor is immediately after this element (right side)
        const after = Editor.after(slateEditor, elementRange);
        const isAfterAdjacent = after && Point.equals(selection.anchor, after);
        
        // Check if cursor is within the element range (inside/at the element)
        const isInsideElement = Range.includes(elementRange, selection.anchor);
        
        setIsAdjacent(isAfterAdjacent || isInsideElement);
      } catch (error) {
        setIsAdjacent(false);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [slateEditor, element]);

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const path = ReactEditor.findPath(editor, element);
    Transforms.removeNodes(editor, { at: path });
  };

  const handleClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).tagName !== 'BUTTON') {
      e.preventDefault();
      e.stopPropagation();
      try {
        const path = ReactEditor.findPath(editor, element);
        const point = Editor.after(editor, path);
        if (point) {
          Transforms.select(editor, point);
          ReactEditor.focus(editor);
        }
      } catch (error) {
        console.error('Error moving cursor:', error);
      }
    }
  };

  return (
    <span
      {...attributes}
      contentEditable={false}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`${styles.variableBlock} ${
        isAdjacent ? styles.adjacent : styles.normal
      }`}
    >
      <span className={styles.text}>{element.variable}</span>
      {(isAdjacent || isHovered) && (
        <button
          onClick={handleDelete}
          className={`${styles.deleteButton} ${
            isAdjacent
              ? styles.deleteButtonAdjacent
              : styles.deleteButtonNormal
          }`}
          title="削除"
        >
          ×
        </button>
      )}
      {children}
    </span>
  );
};

export default VariableBlock;