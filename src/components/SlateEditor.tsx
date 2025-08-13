import React, { useCallback, useMemo, useState } from 'react'
import { createEditor, Descendant, Editor, Transforms, Element as SlateElement, BaseEditor } from 'slate'
import { Slate, Editable, withReact, useSlate, ReactEditor } from 'slate-react'
import { withHistory, HistoryEditor } from 'slate-history'

type CustomEditor = BaseEditor & ReactEditor & HistoryEditor

type ParagraphElement = {
  type: 'paragraph'
  align?: string
  children: CustomText[]
}

type HeadingElement = {
  type: 'heading-one' | 'heading-two'
  align?: string
  children: CustomText[]
}

type BlockQuoteElement = {
  type: 'block-quote'
  align?: string
  children: CustomText[]
}

type ListElement = {
  type: 'bulleted-list' | 'numbered-list'
  align?: string
  children: ListItemElement[]
}

type ListItemElement = {
  type: 'list-item'
  children: CustomText[]
}

type CustomElement = ParagraphElement | HeadingElement | BlockQuoteElement | ListElement | ListItemElement

type FormattedText = {
  text: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  code?: boolean
}

type CustomText = FormattedText

declare module 'slate' {
  interface CustomTypes {
    Editor: CustomEditor
    Element: CustomElement
    Text: CustomText
  }
}

const LIST_TYPES = ['numbered-list', 'bulleted-list']
const TEXT_ALIGN_TYPES = ['left', 'center', 'right', 'justify']

const SlateEditor: React.FC = () => {
  const [editor] = useState(() => withHistory(withReact(createEditor())))

  const initialValue: Descendant[] = useMemo(
    () => [
      {
        type: 'paragraph',
        children: [{ text: 'Welcome to the Slate.js React editor!' }],
      },
      {
        type: 'paragraph',
        children: [
          { text: 'This is editable ' },
          { text: 'rich', bold: true },
          { text: ' text, ' },
          { text: 'much', italic: true },
          { text: ' nicer than a ' },
          { text: '<textarea>', code: true },
          { text: '!' },
        ],
      },
      {
        type: 'paragraph',
        children: [
          {
            text: "Try out the toolbar buttons to format your text. You can make text bold, italic, underlined, or even code!",
          },
        ],
      },
    ],
    []
  )

  const renderElement = useCallback((props: any) => <Element {...props} />, [])
  const renderLeaf = useCallback((props: any) => <Leaf {...props} />, [])

  return (
    <div style={{ border: '1px solid #ccc', borderRadius: '4px', padding: '20px' }}>
      <Slate editor={editor} initialValue={initialValue}>
        <Toolbar>
          <MarkButton format="bold" icon="B" />
          <MarkButton format="italic" icon="I" />
          <MarkButton format="underline" icon="U" />
          <MarkButton format="code" icon="<>" />
          <BlockButton format="heading-one" icon="H1" />
          <BlockButton format="heading-two" icon="H2" />
          <BlockButton format="block-quote" icon="❝" />
          <BlockButton format="numbered-list" icon="1." />
          <BlockButton format="bulleted-list" icon="•" />
          <BlockButton format="left" icon="⬅" />
          <BlockButton format="center" icon="⬌" />
          <BlockButton format="right" icon="➡" />
        </Toolbar>
        <Editable
          renderElement={renderElement}
          renderLeaf={renderLeaf}
          placeholder="Enter some text..."
          spellCheck
          autoFocus
          style={{
            minHeight: '300px',
            padding: '15px',
            fontSize: '16px',
            lineHeight: '1.6',
          }}
        />
      </Slate>
    </div>
  )
}

const Toolbar: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div
      style={{
        borderBottom: '1px solid #ddd',
        padding: '10px',
        marginBottom: '10px',
        display: 'flex',
        gap: '5px',
      }}
    >
      {children}
    </div>
  )
}

const Button: React.FC<{
  active: boolean
  children: React.ReactNode
  onMouseDown: (event: React.MouseEvent) => void
}> = ({ active, children, onMouseDown }) => {
  return (
    <button
      onMouseDown={onMouseDown}
      style={{
        cursor: 'pointer',
        color: active ? '#0066cc' : '#666',
        backgroundColor: active ? '#e6f2ff' : 'white',
        border: '1px solid #ddd',
        borderRadius: '3px',
        padding: '5px 10px',
        fontSize: '14px',
        fontWeight: 'bold',
      }}
    >
      {children}
    </button>
  )
}

const MarkButton: React.FC<{
  format: string
  icon: string
}> = ({ format, icon }) => {
  const editor = useSlate()
  return (
    <Button
      active={isMarkActive(editor, format)}
      onMouseDown={event => {
        event.preventDefault()
        toggleMark(editor, format)
      }}
    >
      {icon}
    </Button>
  )
}

const BlockButton: React.FC<{
  format: string
  icon: string
}> = ({ format, icon }) => {
  const editor = useSlate()
  return (
    <Button
      active={isBlockActive(
        editor,
        format,
        TEXT_ALIGN_TYPES.includes(format) ? 'align' : 'type'
      )}
      onMouseDown={event => {
        event.preventDefault()
        toggleBlock(editor, format)
      }}
    >
      {icon}
    </Button>
  )
}

const Element: React.FC<{
  attributes: any
  children: React.ReactNode
  element: CustomElement
}> = ({ attributes, children, element }) => {
  const style = { textAlign: element.align }
  switch (element.type) {
    case 'block-quote':
      return (
        <blockquote style={{ ...style, borderLeft: '3px solid #ddd', paddingLeft: '10px' }} {...attributes}>
          {children}
        </blockquote>
      )
    case 'bulleted-list':
      return (
        <ul style={style} {...attributes}>
          {children}
        </ul>
      )
    case 'heading-one':
      return (
        <h1 style={style} {...attributes}>
          {children}
        </h1>
      )
    case 'heading-two':
      return (
        <h2 style={style} {...attributes}>
          {children}
        </h2>
      )
    case 'list-item':
      return (
        <li style={style} {...attributes}>
          {children}
        </li>
      )
    case 'numbered-list':
      return (
        <ol style={style} {...attributes}>
          {children}
        </ol>
      )
    default:
      return (
        <p style={style} {...attributes}>
          {children}
        </p>
      )
  }
}

const Leaf: React.FC<{
  attributes: any
  children: React.ReactNode
  leaf: CustomText
}> = ({ attributes, children, leaf }) => {
  if (leaf.bold) {
    children = <strong>{children}</strong>
  }

  if (leaf.code) {
    children = <code style={{ backgroundColor: '#f5f5f5', padding: '2px 4px', borderRadius: '3px' }}>{children}</code>
  }

  if (leaf.italic) {
    children = <em>{children}</em>
  }

  if (leaf.underline) {
    children = <u>{children}</u>
  }

  return <span {...attributes}>{children}</span>
}

const isMarkActive = (editor: CustomEditor, format: string): boolean => {
  const marks = Editor.marks(editor)
  return marks ? marks[format] === true : false
}

const isBlockActive = (editor: CustomEditor, format: string, blockType: string = 'type'): boolean => {
  const { selection } = editor
  if (!selection) return false

  const [match] = Array.from(
    Editor.nodes(editor, {
      at: Editor.unhangRange(editor, selection),
      match: n =>
        !Editor.isEditor(n) &&
        SlateElement.isElement(n) &&
        n[blockType] === format,
    })
  )

  return !!match
}

const toggleMark = (editor: CustomEditor, format: string): void => {
  const isActive = isMarkActive(editor, format)

  if (isActive) {
    Editor.removeMark(editor, format)
  } else {
    Editor.addMark(editor, format, true)
  }
}

const toggleBlock = (editor: CustomEditor, format: string): void => {
  const isActive = isBlockActive(
    editor,
    format,
    TEXT_ALIGN_TYPES.includes(format) ? 'align' : 'type'
  )
  const isList = LIST_TYPES.includes(format)

  Transforms.unwrapNodes(editor, {
    match: n =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      LIST_TYPES.includes(n.type) &&
      !TEXT_ALIGN_TYPES.includes(format),
    split: true,
  })
  let newProperties

  if (TEXT_ALIGN_TYPES.includes(format)) {
    newProperties = {
      align: isActive ? undefined : format,
    }
  } else {
    newProperties = {
      type: isActive ? 'paragraph' : isList ? 'list-item' : format,
    }
  }
  Transforms.setNodes(editor, newProperties)

  if (!isActive && isList) {
    const block = { type: format, children: [] }
    Transforms.wrapNodes(editor, block)
  }
}

export default SlateEditor