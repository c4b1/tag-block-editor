import React from 'react';

type Variable = {
  key: string
  label: string
}

interface VariableButtonProps {
  variable: Variable
  onClick: (variable: Variable) => void
}

const VariableButton: React.FC<VariableButtonProps> = ({ variable, onClick }) => {
  return (
    <button
      onClick={() => onClick(variable)}
      className="px-3 py-1.5 text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md border border-gray-300 transition-colors"
      title={`変数「${variable.label}」を挿入`}
    >
      {variable.label}
    </button>
  );
};

export default VariableButton;