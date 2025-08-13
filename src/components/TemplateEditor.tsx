import React, { useCallback, useMemo, useState } from 'react';
import { createEditor, Transforms, Editor, Range, BaseEditor, Descendant } from 'slate';
import { Slate, Editable, withReact, ReactEditor } from 'slate-react';
import { withHistory, HistoryEditor } from 'slate-history';
import { CustomElement, VariableElement, SlateNode } from '../types/template';
import { useTemplate, isVariableElement, isCustomElement } from '../hooks/useTemplate';
import VariableBlock from './VariableBlock';
import VariableButton from './VariableButton';
import styles from './TemplateEditor.module.css';

type CustomEditor = BaseEditor & ReactEditor & HistoryEditor

type Variable = {
  key: string
  label: string
}

// Slateの型拡張はtypes/template.tsで定義済み

const AVAILABLE_VARIABLES: Variable[] = [
  { key: 'name', label: '名前' },
  { key: 'company', label: '会社名' },
  { key: 'position', label: '役職' },
  { key: 'project', label: 'プロジェクト成果' },
  { key: 'skill', label: 'スキル' },
  { key: 'experience', label: '経験年数' }
];

const initialTemplate = `{{ 名前 }} さん、こんにちは。

{{ プロジェクト成果 }} を通じて、あなたの技術力に感銘を受けました。

弊社では現在、{{ スキル }} のスキルを活かせるポジションを募集しており、ぜひお話しさせていただきたいと思っております。`;

const withVariables = (editor: CustomEditor): CustomEditor => {
  const { isVoid, isInline } = editor;

  editor.isVoid = (element) => {
    return element.type === 'variable' ? true : isVoid(element);
  };

  editor.isInline = (element) => {
    return element.type === 'variable' ? true : isInline(element);
  };

  return editor;
};

const TemplateEditor: React.FC = () => {
  const [editor] = useState(() => 
    withVariables(withHistory(withReact(createEditor())))
  );

  const { serializeToTemplate, deserializeTemplate } = useTemplate();

  const initialValue: Descendant[] = useMemo(
    () => deserializeTemplate(initialTemplate),
    [deserializeTemplate]
  );

  const [value, setValue] = useState(initialValue);

  const renderElement = useCallback((props: any) => {
    switch (props.element.type) {
      case 'variable':
        return <VariableBlock {...props} />;
      default:
        return <DefaultElement {...props} />;
    }
  }, []);

  const renderLeaf = useCallback((props: any) => {
    return <Leaf {...props} />;
  }, []);

  const insertVariable = useCallback((variable: Variable) => {
    const variableNode = {
      type: 'variable',
      variable: variable.label,
      children: [{ text: '' }]
    } satisfies VariableElement;

    const { selection } = editor;
    
    if (selection) {
      Transforms.insertNodes(editor, variableNode);
      
      setTimeout(() => {
        ReactEditor.focus(editor);
        const point = Editor.after(editor, selection.anchor);
        if (point) {
          Transforms.select(editor, point);
        }
      }, 0);
    } else {
      const lastChild = editor.children[editor.children.length - 1];
      if (isCustomElement(lastChild as SlateNode)) {
        const customElement = lastChild as CustomElement;
        Transforms.insertNodes(editor, variableNode, {
          at: [editor.children.length - 1, customElement.children.length]
        });
      }
    }
  }, [editor]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Backspace' || event.key === 'Delete') {
      const { selection } = editor;
      
      if (selection && Range.isCollapsed(selection)) {
        const [match] = Editor.nodes(editor, {
          match: n => isVariableElement(n as SlateNode),
        });
        
        if (match) {
          event.preventDefault();
          Transforms.removeNodes(editor, {
            match: n => isVariableElement(n as SlateNode),
          });
          return;
        }

        if (event.key === 'Backspace') {
          const before = Editor.before(editor, selection);
          if (before) {
            const beforeNode = Editor.node(editor, before);
            if (beforeNode && isVariableElement(beforeNode[0] as SlateNode)) {
              event.preventDefault();
              Transforms.removeNodes(editor, { at: before });
            }
          }
        } else if (event.key === 'Delete') {
          const after = Editor.after(editor, selection);
          if (after) {
            const afterNode = Editor.node(editor, after);
            if (afterNode && isVariableElement(afterNode[0] as SlateNode)) {
              event.preventDefault();
              Transforms.removeNodes(editor, { at: after });
            }
          }
        }
      }
    }
  }, [editor]);

  const outputText = useMemo(() => {
    return serializeToTemplate(value);
  }, [value]);

  return (
    <div className={styles.templateEditor}>
      <div className={styles.container}>
        <h1 className={styles.title}>スカウト文テンプレートエディタ</h1>
        
        <div className={styles.card}>
          <div className={styles.cardContent}>
            <h2 className={styles.cardTitle}>変数を挿入</h2>
            <div className={styles.variablesGrid}>
              {AVAILABLE_VARIABLES.map(variable => (
                <VariableButton
                  key={variable.key}
                  variable={variable}
                  onClick={insertVariable}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle} style={{marginBottom: 0}}>テンプレートエディタ</h2>
          </div>
          <div className={styles.editorContainer}>
            <Slate 
              editor={editor} 
              initialValue={value}
              onChange={(newValue: Descendant[]) => setValue(newValue)}
            >
              <Editable
                renderElement={renderElement}
                renderLeaf={renderLeaf}
                onKeyDown={handleKeyDown}
                placeholder="テンプレートを入力してください..."
                className={styles.slateEditor}
              />
            </Slate>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle} style={{marginBottom: 0}}>出力結果</h2>
          </div>
          <div className={styles.cardContent}>
            <pre className={styles.outputPreview}>
              {outputText}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

const DefaultElement: React.FC<any> = (props) => {
  return <p {...props.attributes}>{props.children}</p>;
};

const Leaf: React.FC<any> = (props) => {
  return <span {...props.attributes}>{props.children}</span>;
};

export default TemplateEditor;