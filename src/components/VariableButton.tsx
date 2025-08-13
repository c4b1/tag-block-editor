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
      className="variable-button"
      title={`変数「${variable.label}」を挿入`}
    >
      {variable.label}
    </button>
  );
};

export default VariableButton;