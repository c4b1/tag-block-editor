import { BaseEditor } from 'slate';
import { ReactEditor } from 'slate-react';
import { HistoryEditor } from 'slate-history';

export type VariableElement = {
  type: 'variable'
  variable: string
  children: CustomText[]
}

export type ParagraphElement = {
  type: 'paragraph'
  children: (CustomText | VariableElement)[]
}

export type CustomElement = VariableElement | ParagraphElement

export type CustomText = {
  text: string
}

export type SlateNode = CustomElement | CustomText

// Slateの型拡張
declare module 'slate' {
  interface CustomTypes {
    Editor: BaseEditor & ReactEditor & HistoryEditor
    Element: CustomElement
    Text: CustomText
  }
}
