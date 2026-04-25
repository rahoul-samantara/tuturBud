import React from 'react';

export const Card = ({ children, className }: any) => <div className={`bg-white shadow rounded ${className}`}>{children}</div>;
export const Button = ({ children, onClick, disabled, variant = 'primary', className }: any) => {
  const base = 'px-4 py-2 rounded font-medium disabled:opacity-50';
  const style = variant === 'primary' ? 'bg-[#4F46E5] text-white' : 'bg-transparent text-slate-700 hover:bg-slate-100';
  return <button className={`${base} ${style} ${className}`} onClick={onClick} disabled={disabled}>{children}</button>;
};
export const Input = (props: any) => <input className={`border rounded px-3 py-2 ${props.className}`} {...props} />;
export const ProgressRing = ({ value }: { value: number }) => (
  <div className="w-10 h-10 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-pulse" title={`Accuracy: ${value}%`} />
);
export const ChatBubble = ({ sender, children }: any) => (
  <div className={`p-4 rounded-xl ${sender === 'ai' ? 'bg-indigo-50 border border-indigo-100' : 'bg-slate-50'}`}>
    {children}
  </div>
);
