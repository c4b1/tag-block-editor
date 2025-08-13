import React from 'react';
import styles from './VariableButton.module.css';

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
      className={styles.variableButton}
      title={`変数「${variable.label}」を挿入`}
    >
      {variable.label}
    </button>
  );
};

export default VariableButton;