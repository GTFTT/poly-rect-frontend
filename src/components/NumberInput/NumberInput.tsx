import React, { useState, useEffect } from 'react';

interface NumberInputProps {
  value: number;
  onChange: (num: number) => void;
}

/**
 * Custom input with custom validation to handle any input number
 * @param value
 * @param onChange
 * @constructor
 */
export const NumberInput: React.FC<NumberInputProps> = ({ value, onChange }) => {
  const [input, setInput] = useState(value.toString());

  useEffect(() => {
    setInput(value.toString());
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInput(val);

    // Check if the string is a valid number
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && /^-?\d*\.?\d*$/.test(val)) {
      onChange(parsed);
    }
  };

  return (
    <input
      type="text"
      value={input}
      onChange={handleChange}
      inputMode="decimal"
      pattern="^-?\d*\.?\d*$"
    />
  );
};