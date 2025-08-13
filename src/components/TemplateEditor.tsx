import React, { useCallback, useMemo, useState } from 'react';
import { createEditor, Transforms, Editor, Range, Point, BaseEditor, Descendant } from 'slate';
import { Slate, Editable, withReact, ReactEditor } from 'slate-react';
import { withHistory, HistoryEditor } from 'slate-history';

type CustomEditor = BaseEditor & ReactEditor & HistoryEditor

type VariableElement = {
  type: 'variable'
  variable: string
  children: CustomText[]
}

type ParagraphElement = {
  type: 'paragraph'
  children: CustomText[]
}

type CustomElement = VariableElement | ParagraphElement

type CustomText = {
  text: string
}

type Variable = {
  key: string
  label: string
}

declare module 'slate' {
  interface CustomTypes {
    Editor: CustomEditor
    Element: CustomElement
    Text: CustomText
  }
}
import VariableBlock from './VariableBlock';
import VariableButton from './VariableButton';
import { serializeToTemplate, deserializeTemplate } from '../utils/templateSerializer';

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
  const { isVoid, isInline, normalizeNode } = editor;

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

  const initialValue: Descendant[] = useMemo(
    () => deserializeTemplate(initialTemplate),
    []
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
      Transforms.insertNodes(editor, variableNode, {
        at: [editor.children.length - 1, editor.children[editor.children.length - 1].children.length]
      });
    }
  }, [editor]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Backspace' || event.key === 'Delete') {
      const { selection } = editor;
      
      if (selection && Range.isCollapsed(selection)) {
        const [match] = Editor.nodes(editor, {
          match: n => n.type === 'variable',
        });
        
        if (match) {
          event.preventDefault();
          Transforms.removeNodes(editor, {
            match: n => n.type === 'variable',
          });
          return;
        }

        if (event.key === 'Backspace') {
          const before = Editor.before(editor, selection);
          if (before) {
            const beforeNode = Editor.node(editor, before);
            if (beforeNode && beforeNode[0].type === 'variable') {
              event.preventDefault();
              Transforms.removeNodes(editor, { at: before });
            }
          }
        } else if (event.key === 'Delete') {
          const after = Editor.after(editor, selection);
          if (after) {
            const afterNode = Editor.node(editor, after);
            if (afterNode && afterNode[0].type === 'variable') {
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
    <div className="template-editor">
      <div className="template-editor-container">
        <h1 className="template-editor-title">スカウト文テンプレートエディタ</h1>
        
        <div className="card">
          <div className="card-content">
            <h2 className="card-title">変数を挿入</h2>
            <div className="variables-grid">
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

        <div className="card">
          <div className="card-header">
            <h2 className="card-title mb-0">テンプレートエディタ</h2>
          </div>
          <div className="editor-container">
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
                className="slate-editor"
              />
            </Slate>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title mb-0">出力結果</h2>
          </div>
          <div className="card-content">
            <pre className="output-preview">
              {outputText}
            </pre>
          </div>
        </div>

        <div className="help-card">
          <h3 className="help-title">使い方</h3>
          <ul className="help-list">
            <li className="help-item">
              <span className="help-bullet">•</span>
              <span>上部のボタンをクリックして変数を挿入できます</span>
            </li>
            <li className="help-item">
              <span className="help-bullet">•</span>
              <span>変数ブロックの×ボタンまたはBackspace/Deleteキーで削除できます（カーソルが隣接時は色が変わります）</span>
            </li>
            <li className="help-item">
              <span className="help-bullet">•</span>
              <span>通常のテキストは自由に編集可能です</span>
            </li>
            <li className="help-item">
              <span className="help-bullet">•</span>
              <span>出力結果は自動的に更新されます</span>
            </li>
          </ul>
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