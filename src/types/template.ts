import { Descendant } from 'slate';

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
